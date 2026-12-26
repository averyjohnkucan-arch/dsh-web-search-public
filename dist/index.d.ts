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
import type { Context, Volatile } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
import { type PublicEngineId } from './types.ts';
export { PUBLIC_PROVIDER_ID, dedupKey, mergeSources, PublicSearchProvider } from './provider.ts';
export type { PublicSearchProviderOptions, MergedSource } from './provider.ts';
export { DEFAULT_ENGINE_BACKOFF_MS, DEFAULT_FAILURE_COOLDOWN_MS, DEFAULT_MAX_ENGINE_BACKOFF_MS, DEFAULT_MAX_RETRIES, DEFAULT_RETRY_DELAY_MS, DEFAULT_SNIPPET_MAX_CHARS, HARD_DEADLINE_MS, SOFT_DEADLINE_MS, } from './provider.ts';
export { createEngines } from './engines/index.ts';
export { chromeUserAgent, latestMajor } from './engines/browser-headers.ts';
export type { CadenceBrowser, OperatingSystem } from './engines/browser-headers.ts';
export { DEFAULT_ENGINE_ORDER, DEFAULT_ENGINE_TIMEOUT_MS, DEFAULT_USER_AGENT, PUBLIC_ENGINE_IDS, } from './types.ts';
export type { PublicEngine, PublicEngineId } from './types.ts';
/** Cordis plugin name used by loader diagnostics. */
export declare const name = "web-search-public";
/** The web seam this provider registers into. */
export declare const inject: string[];
/**
 * Plugin config. Every field is a live `Volatile` reference so the Host
 * settings form can edit it without restarting the plugin; `apply` builds a
 * fresh provider on `loader/volatile-update`.
 */
export interface Config {
    /** Per-engine transport timeout (ms). Default: 30000. Each engine also dies here even if it ignores aggregate cancellation. */
    readonly timeoutMs: Volatile<number>;
    /** Engine ids the fan-out races in this order (the tiebreak for consensus ties);
     * unlisted engines stay disabled. Default: startpage, duckduckgo, ecosia, google, mojeek.
     * An explicit empty array is rejected at activation and ignored on live edit. */
    readonly engines: Volatile<PublicEngineId[]>;
    /** User-Agent sent to the engines. Defaults to a browser-shaped constant. */
    readonly userAgent: Volatile<string>;
    /** Soft aggregate deadline (ms): return as soon as all engines settled or this passes with ≥1 success. Default: 5000. */
    readonly softDeadlineMs: Volatile<number>;
    /** Hard aggregate deadline (ms): the overall budget across retries and their
     * backoff — past it the call returns whatever it has, even nothing. Default: 30000. */
    readonly hardDeadlineMs: Volatile<number>;
    /**
     * Retries for the all-engines-failed aggregate when at least one engine died
     * from a retryable transport failure (HTTP 5xx, timeout, network failure).
     * Each retry re-runs the whole fan-out after a backoff, so a short engine
     * throttle that strips the first attempt still yields results. Hard blocks
     * (HTTP 4xx) are never retried — they open the per-engine breaker instead.
     * Default: 1. 0 disables.
     */
    readonly maxRetries: Volatile<number>;
    /** Base delay before retry #1 (ms), doubled per attempt. Default: 2000. */
    readonly retryDelayMs: Volatile<number>;
    /**
     * Fast-fail window (ms) after a retry-exhausted / all-engines-down failure:
     * searches in this window return a "retry in about Ns" error instead of
     * re-blasting engines that just throttled us. Default: 300000 (5 min).
     * 0 disables.
     */
    readonly failureCooldownMs: Volatile<number>;
    /**
     * Base per-engine circuit-breaker window (ms): an engine that hard-blocks
     * (HTTP 4xx), answers with a challenge wall, or hangs past the aggregate
     * deadline is skipped for this long instead of being re-blasted on every
     * search. Doubles per consecutive trip
     * up to maxEngineBackoffMs; resets after a successful probe. Default: 300000
     * (5 min). 0 disables the per-engine breaker.
     */
    readonly engineBackoffMs: Volatile<number>;
    /** Cap for the doubled per-engine circuit-breaker window. Default: 3600000 (1h). */
    readonly maxEngineBackoffMs: Volatile<number>;
    /**
     * When a positive query constraint (site/inurl/intitle/intext/filetype) would
     * erase every remaining source, relax it (reported via the result's
     * `notices`) instead of returning an empty result. Negative filters are
     * never relaxed. Default: false (explicit intent is honored strictly).
     */
    readonly relaxPositiveConstraints: Volatile<boolean>;
    /**
     * Maximum in-flight engine operations per engine, shared across all
     * concurrent searches; extra operations queue for a slot, bounded by the
     * aggregate hard deadline. Default: 1; 0 disables the limiter.
     */
    readonly maxConcurrentPerEngine: Volatile<number>;
    /**
     * Maximum length (characters, including the trailing `…`) of each returned
     * source snippet. Longer snippets are cut without splitting a surrogate pair.
     * Default: 500; 0 disables truncation.
     */
    readonly snippetMaxChars: Volatile<number>;
}
export declare const Config: z<Schemastery.ObjectS<NoInfer<{
    timeoutMs: z<number, number, "volatile-defined">;
    engines: z<NoInfer<("startpage" | "duckduckgo" | "ecosia" | "google" | "mojeek")[]>, NoInfer<("startpage" | "duckduckgo" | "ecosia" | "google" | "mojeek")[]>, "volatile-defined">;
    userAgent: z<string, string, "volatile-defined">;
    softDeadlineMs: z<number, number, "volatile-defined">;
    hardDeadlineMs: z<number, number, "volatile-defined">;
    maxRetries: z<number, number, "volatile-defined">;
    retryDelayMs: z<number, number, "volatile-defined">;
    failureCooldownMs: z<number, number, "volatile-defined">;
    engineBackoffMs: z<number, number, "volatile-defined">;
    maxEngineBackoffMs: z<number, number, "volatile-defined">;
    relaxPositiveConstraints: z<boolean, boolean, "volatile-defined">;
    maxConcurrentPerEngine: z<number, number, "volatile-defined">;
    snippetMaxChars: z<number, number, "volatile-defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    timeoutMs: z<number, number, "volatile-defined">;
    engines: z<NoInfer<("startpage" | "duckduckgo" | "ecosia" | "google" | "mojeek")[]>, NoInfer<("startpage" | "duckduckgo" | "ecosia" | "google" | "mojeek")[]>, "volatile-defined">;
    userAgent: z<string, string, "volatile-defined">;
    softDeadlineMs: z<number, number, "volatile-defined">;
    hardDeadlineMs: z<number, number, "volatile-defined">;
    maxRetries: z<number, number, "volatile-defined">;
    retryDelayMs: z<number, number, "volatile-defined">;
    failureCooldownMs: z<number, number, "volatile-defined">;
    engineBackoffMs: z<number, number, "volatile-defined">;
    maxEngineBackoffMs: z<number, number, "volatile-defined">;
    relaxPositiveConstraints: z<boolean, boolean, "volatile-defined">;
    maxConcurrentPerEngine: z<number, number, "volatile-defined">;
    snippetMaxChars: z<number, number, "volatile-defined">;
}>>, "plain">;
/** Register the credential-free public search provider with `ctx.web`. */
export declare function apply(ctx: Context, config: Config): void;
//# sourceMappingURL=index.d.ts.map