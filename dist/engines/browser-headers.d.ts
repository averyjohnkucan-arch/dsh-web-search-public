/**
 * Coherent desktop navigation headers for the credential-free engines' plain
 * fetch — a port of oh-my-pi's `browser-headers.ts` minus the randomizer.
 * The header set is derived from the caller's Chrome-shaped `User-Agent`, so
 * client hints (Sec-Ch-Ua*) and the UA string stay internally consistent (a
 * mismatched pair is itself a bot signal). This only makes the cheap fetch
 * path look like a real browser; optional escalation through the host browser
 * service lives in `browser-page.ts`.
 * @module @hy-sde-org/dsh-web-search-public/engines/browser-headers
 */
/** A desktop browser whose stable major advances on a four-week cadence. */
export type CadenceBrowser = 'chrome' | 'firefox';
/** Desktop operating system tokens used in browser user-agent strings. */
export type OperatingSystem = 'windows' | 'macos' | 'linux';
/** Newest stable major of Chrome or Firefox at `now` (ms since the epoch). */
export declare function latestMajor(browser: CadenceBrowser, now?: number): number;
/**
 * Desktop Chrome user agent on `operatingSystem`, at the current stable major
 * unless `version` is given. The default engine UA and `Sec-Ch-Ua` hints are
 * both derived from this so they never disagree.
 */
export declare function chromeUserAgent(operatingSystem?: OperatingSystem, version?: number): string;
/**
 * Build one internally consistent desktop navigation header set for a
 * Chrome-shaped `User-Agent`. Non-Chrome agents still get the Sec-Fetch*
 * navigation shape, just without client hints.
 */
export declare function buildBrowserNavigationHeaders(userAgent: string): Record<string, string>;
//# sourceMappingURL=browser-headers.d.ts.map