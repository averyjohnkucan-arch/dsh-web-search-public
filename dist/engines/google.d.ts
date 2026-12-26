/**
 * Google engine: credential-free scrape of the classic results page. Google is
 * the most bot-challenged engine in the chain, so this engine is expected to
 * frequently advance the chain rather than succeed. When the plain fetch is
 * answered with an enable-JS retry page, a 403/429, or an "unusual traffic"
 * block, it escalates through the optional host browser service and parses the
 * rendered SERP.
 * @module @hy-sde-org/dsh-web-search-public/engines/google
 */
import type { WebSearchSource } from '@deepseek-ai/dsh-web';
import type { PublicEngine, PublicEngineId } from '../types.ts';
import { type PublicSearchRequest } from '../query.ts';
import { type ChallengeVerdict } from './challenge.ts';
import { type LoadedHtmlPage, type PageScraper } from './browser-page.ts';
/**
 * Detect blocking responses and challenge evidence (response-header, live-form
 * or structural DOM) with verdict detail, not terms in query/result text.
 * @param page Loaded search response.
 * @returns A challenge verdict, `'traffic'` for status-only walls, or `undefined` for an accepted page.
 */
export declare function blockVerdict(page: LoadedHtmlPage): ChallengeVerdict | 'traffic' | undefined;
/**
 * Detect blocking responses and challenge markup, not terms in query/result text.
 * @param page Loaded search response.
 * @returns The block reason, or `undefined` for an accepted page.
 */
export declare function blockReason(page: LoadedHtmlPage): 'javascript' | 'traffic' | undefined;
export declare class GoogleEngine implements PublicEngine {
    private readonly userAgent;
    private readonly scraper?;
    readonly id: PublicEngineId;
    readonly querySyntax: import("../query.ts").QuerySyntax;
    constructor(userAgent: string, scraper?: PageScraper | undefined);
    search(request: PublicSearchRequest, signal?: AbortSignal): Promise<WebSearchSource[]>;
}
/** Resolve Google's `/url?q=` redirect wrapper; other usable URLs pass through. Exported for tests. */
export declare function unwrapGoogleHref(href: string): string | undefined;
/** Parse Google's classic results page. Exported for contract tests. */
export declare function parseGoogle(html: string, limit: number): WebSearchSource[];
//# sourceMappingURL=google.d.ts.map