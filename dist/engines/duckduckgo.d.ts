/**
 * DuckDuckGo engine: static HTML endpoint, no credentials, parseable without JS.
 * @module @hy-sde-org/dsh-web-search-public/engines/duckduckgo
 */
import type { WebSearchSource } from '@deepseek-ai/dsh-web';
import { type PublicEngine, type PublicEngineId } from '../types.ts';
import { type PublicSearchRequest } from '../query.ts';
import { type LoadedHtmlPage, type PageScraper } from './browser-page.ts';
import { type ChallengeVerdict } from './challenge.ts';
type ClassifiablePage = Pick<LoadedHtmlPage, 'html' | 'status' | 'cfMitigated' | 'contentType'>;
/**
 * Detect challenge evidence (response-header, live-form, structural DOM) with
 * verdict detail, without rejecting query echoes.
 * @param page Loaded search response.
 * @returns The challenge verdict, or `undefined` when the page is usable.
 */
export declare function blockedVerdict(page: ClassifiablePage): ChallengeVerdict | undefined;
/**
 * Detect blocking statuses and challenge markup.
 * @param page Loaded search response.
 * @returns Whether browser escalation or a challenge failure is required.
 */
export declare function isBlockedPage(page: ClassifiablePage): boolean;
/** Map a parsed BCP 47 `lang:` value to DuckDuckGo's provider-specific `kl`. */
export declare function localeToKl(lang: string | undefined): string | undefined;
/** A `WebSearchSource` may use `title`/optional fields; built via guarded assignment. */
export declare class DuckDuckGoEngine implements PublicEngine {
    private readonly userAgent;
    private readonly scraper?;
    readonly id: PublicEngineId;
    readonly querySyntax: import("../query.ts").QuerySyntax;
    constructor(userAgent: string, scraper?: PageScraper | undefined);
    search(request: PublicSearchRequest, signal?: AbortSignal): Promise<WebSearchSource[]>;
    private escalateOrThrow;
    private escalate;
}
/**
 * Extract the hidden fields from DuckDuckGo's next-page form.
 * Attribute order varies across responses, so each input tag is parsed
 * independently instead of matching one fixed HTML layout.
 */
export declare function parseContinuationForm(html: string): URLSearchParams | undefined;
/** Unwrap DuckDuckGo's `uddg` redirect parameter; other http(s) hrefs pass through. */
export declare function unwrapDdgHref(href: string): string | undefined;
/** Parse DuckDuckGo's static HTML results page into sources. Exported for contract tests. */
export declare function parseDuckDuckGo(html: string, limit: number): WebSearchSource[];
export {};
//# sourceMappingURL=duckduckgo.d.ts.map