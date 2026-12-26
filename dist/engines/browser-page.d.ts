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
/** Maximum rendered HTML characters accepted from browser escalation. */
export declare const MAX_RENDERED_HTML_CHARS: number;
/**
 * HTML plus the response status and final URL after redirects or browser
 * navigation. `contentType`/`cfMitigated` carry the plain-fetch response
 * headers when known (`undefined` for browser-rendered loads, which are HTML
 * by construction and keep the engine predicates as the sole challenge
 * authority).
 */
export interface LoadedHtmlPage {
    html: string;
    status: number;
    url: string;
    /** `content-type` header from the plain fetch, when available. */
    contentType?: string | null;
    /** `cf-mitigated` header from the plain fetch, when available. */
    cfMitigated?: string | null;
}
/**
 * Options for a rendered-HTML page fetch: optional home-page seeding for
 * cookies, an optional ready selector, a per-navigation timeout, an abort
 * signal, and an ALTCHA-interstitial handler.
 */
export interface PageScraperOptions {
    homeUrl?: string;
    ready?: {
        selector: string;
        timeoutMs: number;
    };
    timeoutMs?: number;
    signal?: AbortSignal;
    /** Mojeek-style ALTCHA interstitial: click its checkbox, wait for the PoW redirect to show results. */
    altcha?: {
        resultsSelector: string;
        waitMs: number;
    };
}
/**
 * Fetch a page's rendered HTML through a real browser. The plugin validates
 * the mounted service method and returned fields at the call boundary.
 */
export type PageScraper = (url: string, options: PageScraperOptions) => Promise<LoadedHtmlPage>;
/**
 * Thrown by a lazy {@link PageScraper} when the host browser service is not
 * mounted at call time. {@link browserFetch} translates it into the failure
 * the escalation trigger warrants: a challenge/status trigger becomes a
 * `challenge`/`http` {@link EngineSearchFailure}; a network-failure trigger
 * re-surfaces the original error so a transient transport problem is not
 * misclassified as a challenge.
 */
export declare class BrowserUnavailableError extends Error {
    constructor(message?: string);
}
/** Browser escalation configuration for one engine. */
export interface BrowserFallbackOptions {
    /** The real-browser page loader (host `ctx.browser.fetchPageHtml`). */
    readonly scrape: PageScraper;
    /** Seed this homepage first so its cookies apply to the target navigation. */
    readonly homeUrl?: string;
    /** Best-effort wait for the results list to render. */
    readonly ready?: {
        selector: string;
        timeoutMs: number;
    };
    /** `true` when the loaded page is a challenge/bot wall (advance to browser or retry). */
    readonly shouldFallback: (page: LoadedHtmlPage) => boolean;
    /** ALTCHA interstitial handling for this engine (click checkbox → wait for results). */
    readonly altcha?: {
        resultsSelector: string;
        waitMs: number;
    };
    /** Retries inside the browser for page loads that still classify as blocked. Default: 1. */
    readonly attempts?: number;
    /** Delay between browser retries (ms). */
    readonly retryDelayMs?: number;
}
/** Controls a browser-profiled fetch and its optional browser fallback. */
export interface BrowserFetchOptions {
    /** Agent identity — coherent headers are derived from it. */
    readonly userAgent: string;
    readonly signal?: AbortSignal;
    /** Plain-fetch transport bound (ms); the fan-out's engine timeout also applies. */
    readonly timeoutMs?: number;
    /** Browser navigation bound (ms) per `goto`. Default: {@link BROWSER_PAGE_TIMEOUT_MS}. */
    readonly pageTimeoutMs?: number;
    readonly referer?: string;
    /** Extra headers merged over the navigation set (e.g. cookie seeding). */
    readonly headers?: Readonly<Record<string, string>>;
    /** Escalation config; absent = fetch-only. */
    readonly browser?: BrowserFallbackOptions;
    /** Test seam: an injected fetch never escalates (mirrors omp's `fetch` option). */
    readonly fetchImpl?: typeof fetch;
}
/** Default per-`goto` bound for the browser fallback (below the 60 s tool budget). */
export declare const BROWSER_PAGE_TIMEOUT_MS = 30000;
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
export declare function browserEscalate(url: string, options: BrowserFetchOptions): Promise<LoadedHtmlPage>;
/** Fetch with a browser profile; escalate rejected/challenged responses to the real browser. */
export declare function browserFetch(url: string, options: BrowserFetchOptions): Promise<LoadedHtmlPage>;
//# sourceMappingURL=browser-page.d.ts.map