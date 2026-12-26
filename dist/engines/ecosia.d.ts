/**
 * Ecosia engine: credential-free Google-indexed results served as static HTML.
 * Escalates through the optional host browser service when Cloudflare answers
 * the plain fetch with an "Ecosia Firewall" managed challenge instead of
 * results.
 * @module @hy-sde-org/dsh-web-search-public/engines/ecosia
 */
import type { WebSearchSource } from '@deepseek-ai/dsh-web';
import type { PublicEngine, PublicEngineId } from '../types.ts';
import { type PublicSearchRequest } from '../query.ts';
import { type LoadedHtmlPage, type PageScraper } from './browser-page.ts';
import { type ChallengeVerdict } from './challenge.ts';
/**
 * Detect challenge evidence (response-header, live-form or structural DOM)
 * with verdict detail, without rejecting query echoes.
 * @param page Loaded search response.
 * @returns The challenge verdict, or `undefined` when the page is a usable result page.
 */
export declare function blockedVerdict(page: LoadedHtmlPage): ChallengeVerdict | undefined;
/**
 * Detect blocking statuses and challenge markup without rejecting query echoes.
 * @param page Loaded search response.
 * @returns Whether browser escalation or a challenge failure is required.
 */
export declare function isBlockedPage(page: LoadedHtmlPage): boolean;
export declare class EcosiaEngine implements PublicEngine {
    private readonly userAgent;
    private readonly scraper?;
    readonly id: PublicEngineId;
    readonly querySyntax: import("../query.ts").QuerySyntax;
    constructor(userAgent: string, scraper?: PageScraper | undefined);
    search(request: PublicSearchRequest, signal?: AbortSignal): Promise<WebSearchSource[]>;
}
/** Parse Ecosia's server-rendered result page. Exported for contract tests. */
export declare function parseEcosia(html: string, limit: number): WebSearchSource[];
//# sourceMappingURL=ecosia.d.ts.map