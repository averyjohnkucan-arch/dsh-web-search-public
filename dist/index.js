/**
 * `@hy-sde-org/dsh-web-search-public`: registers a credential-free `WebSearchProvider`
 * with `ctx.web`. A function/namespace plugin (NOT a default-export service): a
 * search provider does not own the `ctx.web` key — it registers INTO the seam's
 * provider registry, like the other `dsh-web-search-*` packages. The provider
 * fans one query out to all anonymous engines concurrently (Startpage →
 * DuckDuckGo → Ecosia → Google → Mojeek) and consolidates the answers by
 * cross-engine consensus, bounding the call with a soft/hard deadline pair, so
 * no API key or credential is required.
 * @module @hy-sde-org/dsh-web-search-public
 */
import z from '@deepseek-ai/schemastery';
import { createEngines } from "./engines/index.js";
import { BrowserUnavailableError, } from "./engines/browser-page.js";
import { DEFAULT_ENGINE_BACKOFF_MS, DEFAULT_FAILURE_COOLDOWN_MS, DEFAULT_MAX_ENGINE_BACKOFF_MS, DEFAULT_MAX_RETRIES, DEFAULT_RETRY_DELAY_MS, DEFAULT_SNIPPET_MAX_CHARS, HARD_DEADLINE_MS, PUBLIC_PROVIDER_ID, PublicSearchProvider, SOFT_DEADLINE_MS, } from "./provider.js";
import { EngineSearchFailure } from "./types.js";
import { DEFAULT_ENGINE_ORDER, DEFAULT_ENGINE_TIMEOUT_MS, DEFAULT_USER_AGENT, PUBLIC_ENGINE_IDS, } from "./types.js";
export { PUBLIC_PROVIDER_ID, dedupKey, mergeSources, PublicSearchProvider } from "./provider.js";
export { DEFAULT_ENGINE_BACKOFF_MS, DEFAULT_FAILURE_COOLDOWN_MS, DEFAULT_MAX_ENGINE_BACKOFF_MS, DEFAULT_MAX_RETRIES, DEFAULT_RETRY_DELAY_MS, DEFAULT_SNIPPET_MAX_CHARS, HARD_DEADLINE_MS, SOFT_DEADLINE_MS, } from "./provider.js";
export { createEngines } from "./engines/index.js";
export { chromeUserAgent, latestMajor } from "./engines/browser-headers.js";
export { DEFAULT_ENGINE_ORDER, DEFAULT_ENGINE_TIMEOUT_MS, DEFAULT_USER_AGENT, PUBLIC_ENGINE_IDS, } from "./types.js";
/** Cordis plugin name used by loader diagnostics. */
export const name = 'web-search-public';
/** The web seam this provider registers into. */
export const inject = ['web'];
export const Config = z.object({
    timeoutMs: z.number().step(1).min(1000).default(DEFAULT_ENGINE_TIMEOUT_MS).volatile(),
    engines: z.array(z.union(PUBLIC_ENGINE_IDS)).default([...DEFAULT_ENGINE_ORDER]).volatile(),
    userAgent: z.string().default(DEFAULT_USER_AGENT).volatile(),
    softDeadlineMs: z.number().step(1).min(1).default(SOFT_DEADLINE_MS).volatile(),
    hardDeadlineMs: z.number().step(1).min(1).default(HARD_DEADLINE_MS).volatile(),
    maxRetries: z.number().step(1).min(0).default(DEFAULT_MAX_RETRIES).volatile(),
    retryDelayMs: z.number().step(1).min(1).default(DEFAULT_RETRY_DELAY_MS).volatile(),
    failureCooldownMs: z.number().step(1).min(0).default(DEFAULT_FAILURE_COOLDOWN_MS).volatile(),
    engineBackoffMs: z.number().step(1).min(0).default(DEFAULT_ENGINE_BACKOFF_MS).volatile(),
    maxEngineBackoffMs: z.number().step(1).min(0).default(DEFAULT_MAX_ENGINE_BACKOFF_MS).volatile(),
    relaxPositiveConstraints: z.boolean().default(false).volatile(),
    maxConcurrentPerEngine: z.number().step(1).min(0).default(1).volatile(),
    snippetMaxChars: z.number().step(1).min(0).default(DEFAULT_SNIPPET_MAX_CHARS).volatile(),
});
/** Configured timeout and deadlines must be positive integers; hard must not precede soft. */
function assertPositiveInteger(name, value) {
    if (!Number.isInteger(value) || value < 1) {
        throw new Error(`web-search-public: ${name} must be a positive integer`);
    }
}
/** Configured retry/cooldown values must be non-negative integers. */
function assertNonNegativeInteger(name, value) {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(`web-search-public: ${name} must be a non-negative integer`);
    }
}
/** Whether a value exposes the optional host browser scraper method. */
function hasPageScraper(value) {
    return typeof value === 'object'
        && value !== null
        && 'fetchPageHtml' in value
        && typeof value.fetchPageHtml === 'function';
}
/** Validate the actual host response before an engine trusts it as rendered HTML. */
function isLoadedHtmlPage(value) {
    return typeof value === 'object'
        && value !== null
        && 'html' in value
        && typeof value.html === 'string'
        && 'status' in value
        && typeof value.status === 'number'
        && 'url' in value
        && typeof value.url === 'string';
}
/**
 * Browser escalation resolves and validates the live host service lazily. A
 * missing service remains an expected optional-capability failure; a method or
 * response mismatch is an invalid engine response instead of unchecked data.
 */
function resolveBrowserScraper(ctx) {
    return async (url, options) => {
        let browser;
        try {
            browser = ctx.get('browser');
        }
        catch {
            throw new BrowserUnavailableError();
        }
        if (!hasPageScraper(browser))
            throw new BrowserUnavailableError();
        const page = await browser.fetchPageHtml(url, options);
        if (!isLoadedHtmlPage(page)) {
            throw new EngineSearchFailure('invalidResponse', 'browser escalation returned an invalid page; expected string html/url and numeric status');
        }
        return page;
    };
}
/** Read and validate the current value of every volatile config reference. */
function readConfig(config) {
    const engines = [...config.engines.get()];
    if (engines.length === 0) {
        throw new Error('web-search-public: engines must include at least one engine id; omit engines for the default set');
    }
    const rawUserAgent = config.userAgent.get();
    const userAgent = rawUserAgent.length > 0 ? rawUserAgent : DEFAULT_USER_AGENT;
    const timeoutMs = config.timeoutMs.get();
    const softDeadlineMs = config.softDeadlineMs.get();
    const hardDeadlineMs = config.hardDeadlineMs.get();
    const maxRetries = config.maxRetries.get();
    const retryDelayMs = config.retryDelayMs.get();
    const failureCooldownMs = config.failureCooldownMs.get();
    const engineBackoffMs = config.engineBackoffMs.get();
    const maxEngineBackoffMs = config.maxEngineBackoffMs.get();
    const relaxPositiveConstraints = config.relaxPositiveConstraints.get();
    const maxConcurrentPerEngine = config.maxConcurrentPerEngine.get();
    const snippetMaxChars = config.snippetMaxChars.get();
    assertPositiveInteger('timeoutMs', timeoutMs);
    assertPositiveInteger('softDeadlineMs', softDeadlineMs);
    assertPositiveInteger('hardDeadlineMs', hardDeadlineMs);
    assertNonNegativeInteger('maxRetries', maxRetries);
    assertPositiveInteger('retryDelayMs', retryDelayMs);
    assertNonNegativeInteger('failureCooldownMs', failureCooldownMs);
    assertNonNegativeInteger('engineBackoffMs', engineBackoffMs);
    assertNonNegativeInteger('maxEngineBackoffMs', maxEngineBackoffMs);
    assertNonNegativeInteger('maxConcurrentPerEngine', maxConcurrentPerEngine);
    assertNonNegativeInteger('snippetMaxChars', snippetMaxChars);
    if (hardDeadlineMs < softDeadlineMs) {
        throw new Error('web-search-public: hardDeadlineMs must be >= softDeadlineMs');
    }
    if (maxEngineBackoffMs < engineBackoffMs) {
        throw new Error('web-search-public: maxEngineBackoffMs must be >= engineBackoffMs');
    }
    return {
        engines,
        userAgent,
        timeoutMs,
        softDeadlineMs,
        hardDeadlineMs,
        maxRetries,
        retryDelayMs,
        failureCooldownMs,
        engineBackoffMs,
        maxEngineBackoffMs,
        relaxPositiveConstraints,
        maxConcurrentPerEngine,
        snippetMaxChars,
    };
}
/** Build one provider instance from the current config snapshot. */
function buildProvider(ctx, config) {
    const values = readConfig(config);
    return new PublicSearchProvider({
        engines: createEngines(values.engines, values.userAgent, resolveBrowserScraper(ctx)),
        timeoutMs: values.timeoutMs,
        softDeadlineMs: values.softDeadlineMs,
        hardDeadlineMs: values.hardDeadlineMs,
        maxRetries: values.maxRetries,
        retryDelayMs: values.retryDelayMs,
        failureCooldownMs: values.failureCooldownMs,
        engineBackoffMs: values.engineBackoffMs,
        maxEngineBackoffMs: values.maxEngineBackoffMs,
        relaxPositiveConstraints: values.relaxPositiveConstraints,
        maxConcurrentPerEngine: values.maxConcurrentPerEngine,
        snippetMaxChars: values.snippetMaxChars,
    });
}
/** Whether a service exposes the Host settings presentation hook. */
function isConfigurableSettings(value) {
    return typeof value === 'object'
        && value !== null
        && 'configure' in value
        && typeof value.configure === 'function';
}
/** Tell the Host a dedicated configuration page renders this plugin's volatile fields. */
function configureSettingsPresentation(ctx) {
    ctx.inject(['settings'], (scope) => {
        const settings = scope.get('settings');
        if (!isConfigurableSettings(settings))
            return;
        scope.effect(() => settings.configure({ auto: false }, ctx.fiber), 'web-search-public: settings presentation');
    });
}
/** Register the credential-free public search provider with `ctx.web`. */
export function apply(ctx, config) {
    configureSettingsPresentation(ctx);
    let current = buildProvider(ctx, config);
    const retiring = new Set();
    // The registered descriptor delegates to the current instance so a live
    // config edit can swap providers without unregistering the public id.
    ctx.web.registerSearchProvider({
        id: PUBLIC_PROVIDER_ID,
        title: current.title,
        description: current.description,
        available: () => current.available(),
        search: (request, signal) => current.search(request, signal),
    });
    ctx.on('loader/volatile-update', () => {
        let next;
        try {
            next = buildProvider(ctx, config);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            ctx.logger.warn(`web-search-public: ignored invalid live configuration: ${message}`);
            return;
        }
        const previous = current;
        current = next;
        retiring.add(previous);
        // In-flight searches finish against the previous snapshot; new searches
        // use the updated one immediately.
        void previous.whenIdle()
            .then(() => previous.dispose())
            .catch(() => previous.dispose())
            .finally(() => { retiring.delete(previous); });
    });
    // Unloading aborts in-flight searches and drains every instance (async
    // disposers are awaited by the loader) instead of abandoning requests.
    ctx.effect(() => async () => {
        const providers = [current, ...retiring];
        retiring.clear();
        await Promise.allSettled(providers.map(provider => provider.dispose()));
    }, 'web-search-public: drain in-flight searches');
}
//# sourceMappingURL=index.js.map