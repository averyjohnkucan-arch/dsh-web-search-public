/**
 * Browser-profiled fetch with host-browser escalation — a port of
 * oh-my-pi's `browser-page.ts` against the harness' own `ctx.browser` service.
 *
 * Path division of labor (same as omp): every engine first tries a plain
 * `fetch` carrying coherent navigation headers (`browser-headers.ts`); when
 * that fails, returns a non-2xx, or the body smells like a bot challenge
 * (Cloudflare firewall, ALTCHA wall, "unusual traffic", …), the engines that
 * are browser-backed escalate to a real (stealth-patched / patchright)
 * browser via the injected {@link PageScraper}. The scraper lives in the
 * browser host service (`BrowserService.fetchPageHtml`) — never the tool —
 * and is optional: without one the engine simply stays fetch-only, so this
 * package keeps zero hard dependency on it.
 *
 * Redirect policy is per-transport and honest about it: the plain-fetch leg
 * uses `redirect: 'error'`, so a redirect is rejected before any `Location`
 * target is contacted (it escalates to the browser where one is mounted — the
 * browser then navigates like a real browser and follows redirects). A caller
 * abort is terminal: an aborted fetch never escalates, and an abort observed
 * at any step surfaces as a canceled {@link EngineSearchFailure}. Every
 * terminal outcome is structured — challenge walls and clean non-2xx pages
 * throw instead of returning a page the caller would parse as "no results".
 * @module @hy-sde-org/dsh-web-search-public/engines/browser-page
 */
import { EngineSearchFailure } from "../types.js";
import { buildBrowserNavigationHeaders } from "./browser-headers.js";
import { challengePageInput, describeChallenge, scanChallengePage } from "./challenge.js";
import { readHtmlResponse } from "./http.js";
/** Maximum rendered HTML characters accepted from browser escalation. */
export const MAX_RENDERED_HTML_CHARS = 2 * 1024 * 1024;
function assertRenderedHtmlLimit(page) {
    if (page.html.length > MAX_RENDERED_HTML_CHARS) {
        throw new EngineSearchFailure('invalidResponse', `rendered page exceeded the ${MAX_RENDERED_HTML_CHARS}-character HTML limit`);
    }
    return page;
}
/**
 * Thrown by a lazy {@link PageScraper} when the host browser service is not
 * mounted at call time. {@link browserFetch} translates it into the failure
 * the escalation trigger warrants: a challenge/status trigger becomes a
 * `challenge`/`http` {@link EngineSearchFailure}; a network-failure trigger
 * re-surfaces the original error so a transient transport problem is not
 * misclassified as a challenge.
 */
export class BrowserUnavailableError extends Error {
    constructor(message = 'browser escalation unavailable: the browser service is not mounted') {
        super(message);
        this.name = 'BrowserUnavailableError';
    }
}
/** Default per-`goto` bound for the browser fallback (below the 60 s tool budget). */
export const BROWSER_PAGE_TIMEOUT_MS = 30_000;
/** Abort-aware delay: rejects as canceled when the signal fires mid-wait. */
function delay(ms, signal) {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(new EngineSearchFailure('canceled', 'aborted by caller'));
            return;
        }
        const onAbort = () => {
            clearTimeout(timer);
            reject(new EngineSearchFailure('canceled', 'aborted by caller'));
        };
        const timer = setTimeout(() => {
            signal?.removeEventListener('abort', onAbort);
            resolve();
        }, ms);
        signal?.addEventListener('abort', onAbort, { once: true });
    });
}
async function fetchHtmlPage(url, options) {
    const headers = {
        ...buildBrowserNavigationHeaders(options.userAgent),
        ...(options.referer !== undefined
            ? { Referer: options.referer, 'Sec-Fetch-Site': 'same-origin' }
            : {}),
        ...options.headers,
    };
    let response;
    try {
        response = await (options.fetchImpl ?? fetch)(url, {
            headers,
            redirect: 'error',
            ...(options.signal !== undefined ? { signal: options.signal } : {}),
        });
    }
    catch (error) {
        // `redirect: 'error'` rejects a redirect response as TypeError before any
        // Location target is contacted, and undici reports network-level failures
        // as TypeError too — both are retryable transport problems.
        if (error instanceof TypeError) {
            throw new EngineSearchFailure('transport', `redirect rejected or network failure: ${error.message}`);
        }
        throw error;
    }
    return {
        html: await readHtmlResponse(response),
        status: response.status,
        url: response.url || url,
        contentType: response.headers.get('content-type'),
        cfMitigated: response.headers.get('cf-mitigated'),
    };
}
/**
 * The fork-harmonized response scan (cf-mitigated header, live challenge
 * form, non-2xx vendor markers) over a loaded page. Structural DOM evidence
 * is deliberately NOT part of this scan: browser escalation must not widen
 * on a results page that merely embeds a widget — DOM detection stays the
 * engine predicates' job behind the zero-organic-results guard.
 */
function pageChallenge(page) {
    return scanChallengePage(challengePageInput(page));
}
/**
 * Run the browser escalation attempts. `onUnavailable` converts a
 * {@link BrowserUnavailableError} from the scraper into the failure the
 * original escalation trigger warrants (never returns).
 */
async function browseHtmlPage(url, fallback, pageTimeoutMs, signal, onUnavailable) {
    const attempts = Math.max(1, fallback.attempts ?? 1);
    const retryDelayMs = fallback.retryDelayMs ?? 0;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
        // The retry wait is abort-aware: an abort during the delay rejects before
        // another scrape can start.
        if (attempt > 0 && retryDelayMs > 0)
            await delay(retryDelayMs, signal);
        // Caller cancellation is terminal: never start (or continue) a browser
        // navigation for an already-aborted search.
        if (signal?.aborted)
            throw new EngineSearchFailure('canceled', 'aborted by caller');
        let loaded;
        try {
            loaded = assertRenderedHtmlLimit(await fallback.scrape(url, {
                ...(fallback.homeUrl !== undefined ? { homeUrl: fallback.homeUrl } : {}),
                ...(fallback.ready !== undefined ? { ready: fallback.ready } : {}),
                ...(fallback.altcha !== undefined ? { altcha: fallback.altcha } : {}),
                timeoutMs: pageTimeoutMs,
                ...(signal !== undefined ? { signal } : {}),
            }));
        }
        catch (error) {
            if (error instanceof BrowserUnavailableError)
                onUnavailable();
            throw error;
        }
        // A page that lands after the caller aborted is discarded, not parsed.
        if (signal?.aborted)
            throw new EngineSearchFailure('canceled', 'aborted by caller');
        if (!fallback.shouldFallback(loaded)) {
            if (loaded.status >= 200 && loaded.status < 300)
                return loaded;
            // A clean non-2xx page from the browser navigation: no point retrying.
            throw new EngineSearchFailure('http', `HTTP ${loaded.status}`, loaded.status);
        }
        if (attempt === attempts - 1) {
            // The last attempt still classified as a challenge wall: surface a
            // structured failure instead of returning a page the caller would
            // parse as "no results".
            throw new EngineSearchFailure('challenge', `browser search failed: every attempt answered with a challenge page (${url})`);
        }
    }
    throw new EngineSearchFailure('challenge', 'browser search failed: every attempt answered with a challenge page');
}
/**
 * Navigate directly through the browser without a preceding plain fetch.
 * Engines with a custom plain request (for example Startpage's homepage-token
 * POST) use this after the plain page is classified as blocked or the plain
 * request fails, so the browser gets the canonical GET search URL.
 * @param url target URL to navigate in the browser.
 * @param options browser options; `browser` must be configured.
 * @returns the rendered page after retries and challenge checks.
 * @throws {BrowserUnavailableError} when the host browser service is not mounted.
 */
export async function browserEscalate(url, options) {
    const fallback = options.browser;
    if (fallback === undefined) {
        throw new BrowserUnavailableError('browser escalation is not configured');
    }
    if (options.signal?.aborted)
        throw new EngineSearchFailure('canceled', 'aborted by caller');
    return browseHtmlPage(url, fallback, options.pageTimeoutMs ?? BROWSER_PAGE_TIMEOUT_MS, options.signal, () => {
        throw new BrowserUnavailableError();
    });
}
/** Fetch with a browser profile; escalate rejected/challenged responses to the real browser. */
export async function browserFetch(url, options) {
    const fallback = options.browser;
    let page;
    try {
        page = await fetchHtmlPage(url, options);
    }
    catch (error) {
        // Cancellation is terminal — an aborted fetch must never escalate.
        if (options.signal?.aborted)
            throw new EngineSearchFailure('canceled', 'aborted by caller');
        if (fallback === undefined || options.fetchImpl !== undefined)
            throw error;
        return browseHtmlPage(url, fallback, options.pageTimeoutMs ?? BROWSER_PAGE_TIMEOUT_MS, options.signal, () => {
            // No browser to escalate a transport failure to: surface the original
            // error so it keeps its retryable-transport classification.
            throw error;
        });
    }
    // A result that lands after the caller aborted is discarded, not parsed.
    if (options.signal?.aborted)
        throw new EngineSearchFailure('canceled', 'aborted by caller');
    if (fallback === undefined || options.fetchImpl !== undefined) {
        // No escalation available: a clean non-2xx page is a structured http
        // failure instead of a body the engines would parse (fetch-only engines
        // must not scrape a 503 response into "sources"). A non-2xx page carrying
        // challenge evidence (header, live form or vendor marker) names the
        // protection instead.
        const verdict = pageChallenge(page);
        if (!(page.status >= 200 && page.status < 300)) {
            if (verdict !== undefined) {
                throw new EngineSearchFailure('challenge', `bot challenge (${describeChallenge(verdict)}; HTTP ${page.status}) and no browser service mounted to escalate`);
            }
            throw new EngineSearchFailure('http', `HTTP ${page.status}`, page.status);
        }
        return page;
    }
    const isSuccessful = page.status >= 200 && page.status < 300;
    if (isSuccessful && !fallback.shouldFallback(page) && pageChallenge(page) === undefined)
        return page;
    return browseHtmlPage(url, fallback, options.pageTimeoutMs ?? BROWSER_PAGE_TIMEOUT_MS, options.signal, () => {
        // The trigger was a status/challenge, so the missing browser turns it into
        // the structured failure it warrants (a 5xx stays `http`, not `challenge`).
        const verdict = pageChallenge(page);
        if (fallback.shouldFallback(page) || verdict !== undefined) {
            const detail = verdict === undefined ? '' : `${describeChallenge(verdict)}; `;
            throw new EngineSearchFailure('challenge', `bot challenge (${detail}HTTP ${page.status}) and no browser service mounted to escalate`);
        }
        throw new EngineSearchFailure('http', `HTTP ${page.status}`, page.status);
    });
}
//# sourceMappingURL=browser-page.js.map