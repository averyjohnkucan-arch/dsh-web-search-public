/**
 * Startpage engine: lifts the anonymous search form's hidden fields from the
 * homepage, then posts the query. Results are Google-indexed but the page is
 * parseable without JS (may be bot-challenged).
 * @module @hy-sde-org/dsh-web-search-public/engines/startpage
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
export declare class StartpageEngine implements PublicEngine {
    private readonly userAgent;
    private readonly scraper?;
    readonly id: PublicEngineId;
    readonly querySyntax: import("../query.ts").QuerySyntax;
    constructor(userAgent: string, scraper?: PageScraper | undefined);
    search(request: PublicSearchRequest, signal?: AbortSignal): Promise<WebSearchSource[]>;
    private escalateOrThrow;
    private escalate;
}
/** Hidden fields Startpage's search form needs; the `query` field is supplied by callers. Exported for tests. */
export declare function collectHiddenInputs(html: string): Record<string, string>;
/** Parse Startpage's result page. Exported for contract tests. */
export declare function parseStartpage(html: string, limit: number): WebSearchSource[];
export {};
//# sourceMappingURL=startpage.d.ts.map