/**
 * Mojeek engine: independent index, credential-free and the most no-JS friendly
 * engine in the chain. It escalates through the optional host browser service
 * when the plain fetch is answered with the ALTCHA proof-of-work wall or an
 * automated-query refusal. The escalation asks the browser service to handle
 * ALTCHA, waits for the results list, and retries once.
 * @module @hy-sde-org/dsh-web-search-public/engines/mojeek
 */
import type { WebSearchSource } from '@deepseek-ai/dsh-web';
import { type PublicEngine, type PublicEngineId } from '../types.ts';
import { type PublicSearchRequest } from '../query.ts';
import { type LoadedHtmlPage, type PageScraper } from './browser-page.ts';
import { type ChallengeVerdict } from './challenge.ts';
/**
 * Detect challenge markup (response-header, live-form or structural DOM
 * evidence) only when no organic results are available.
 * @param page Loaded search response.
 * @returns The challenge verdict, or `undefined` when the page is a usable result page.
 */
export declare function robotVerdict(page: LoadedHtmlPage): ChallengeVerdict | undefined;
/**
 * Detect challenge markup only when no organic results are available.
 * @param page Loaded search response.
 * @returns Whether browser escalation or a challenge failure is required.
 */
export declare function isRobotPage(page: LoadedHtmlPage): boolean;
export declare class MojeekEngine implements PublicEngine {
    private readonly userAgent;
    private readonly scraper?;
    readonly id: PublicEngineId;
    readonly querySyntax: import("../query.ts").QuerySyntax;
    constructor(userAgent: string, scraper?: PageScraper | undefined);
    search(request: PublicSearchRequest, signal?: AbortSignal): Promise<WebSearchSource[]>;
}
/** Parse Mojeek's `ul.results-standard` list. Exported for contract tests. */
export declare function parseMojeek(html: string, limit: number): WebSearchSource[];
//# sourceMappingURL=mojeek.d.ts.map