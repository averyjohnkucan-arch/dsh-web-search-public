/**
 * Ecosia engine: credential-free Google-indexed results served as static HTML.
 * Escalates through the optional host browser service when Cloudflare answers
 * the plain fetch with an "Ecosia Firewall" managed challenge instead of
 * results.
 * @module @hy-sde-org/dsh-web-search-public/engines/ecosia
 */
import { EngineSearchFailure } from "../types.js";
import { formatScraperQuery, GOOGLE_QUERY_SYNTAX } from "../query.js";
import { browserFetch } from "./browser-page.js";
import { challengePageInput, classifyChallengeResponse, describeChallenge } from "./challenge.js";
import { acceptSearchPage, anchors, dedupeSources, elementText, elementsByClass, isUsableUrl, scanTags, stripNoise } from "./html.js";
const SEARCH_URL = 'https://www.ecosia.org/search';
const ECOSIA_HOME_URL = 'https://www.ecosia.org/';
const RESULT_RENDER_TIMEOUT_MS = 10_000;
/**
 * Detect challenge evidence (response-header, live-form or structural DOM)
 * with verdict detail, without rejecting query echoes.
 * @param page Loaded search response.
 * @returns The challenge verdict, or `undefined` when the page is a usable result page.
 */
export function blockedVerdict(page) {
    const verdict = classifyChallengeResponse(challengePageInput(page));
    if (verdict === undefined || parseEcosia(page.html, 1).length > 0)
        return undefined;
    return verdict;
}
/**
 * Detect blocking statuses and challenge markup without rejecting query echoes.
 * @param page Loaded search response.
 * @returns Whether browser escalation or a challenge failure is required.
 */
export function isBlockedPage(page) {
    return page.status === 403 || page.status === 429 || blockedVerdict(page) !== undefined;
}
export class EcosiaEngine {
    userAgent;
    scraper;
    id = 'ecosia';
    querySyntax = GOOGLE_QUERY_SYNTAX;
    constructor(userAgent, scraper) {
        this.userAgent = userAgent;
        this.scraper = scraper;
    }
    async search(request, signal) {
        const url = `${SEARCH_URL}?${new URLSearchParams({ q: formatScraperQuery(request.query, request.parsedQuery), method: 'index' })}`;
        const page = await browserFetch(url, {
            userAgent: this.userAgent,
            ...(signal !== undefined ? { signal } : {}),
            referer: ECOSIA_HOME_URL,
            ...(this.scraper !== undefined
                ? {
                    browser: {
                        scrape: this.scraper,
                        homeUrl: ECOSIA_HOME_URL,
                        ready: { selector: 'article[data-test-id="organic-result"]', timeoutMs: RESULT_RENDER_TIMEOUT_MS },
                        shouldFallback: isBlockedPage,
                    },
                }
                : {}),
        });
        // Block classification is independent of browser availability: without a
        // scraper there is no escalation path, and a known block page must become
        // a structured challenge failure — never a successful empty search.
        if (isBlockedPage(page)) {
            const verdict = blockedVerdict(page);
            throw new EngineSearchFailure('challenge', `ecosia answered with a bot challenge page${verdict === undefined ? '' : ` (${describeChallenge(verdict)})`}`);
        }
        return acceptSearchPage(this.id, page.html, parseEcosia(page.html, Number.POSITIVE_INFINITY));
    }
}
function isEcosiaHost(href) {
    try {
        const host = new URL(href).hostname;
        return host === 'ecosia.org' || host.endsWith('.ecosia.org');
    }
    catch {
        return false;
    }
}
function resolveEcosiaUrl(href) {
    if (href === undefined || !isUsableUrl(href) || isEcosiaHost(href))
        return undefined;
    return href;
}
/** Current Ecosia markup: `<article data-test-id="organic-result">` cards. */
function parseEcosiaOrganic(html, limit) {
    const articles = scanTags(html, (tag, attrs) => tag === 'article' && attrs['data-test-id'] === 'organic-result');
    const sources = [];
    for (let i = 0; i < articles.length && sources.length < limit; i += 1) {
        const article = articles[i];
        if (article === undefined)
            continue;
        const region = html.slice(article.end, articles[i + 1]?.start ?? html.length);
        const titleTag = scanTags(region, (_tag, attrs) => attrs['data-test-id'] === 'result-title').at(0);
        if (titleTag === undefined)
            continue;
        const link = anchors(region).filter(anchor => anchor.start <= titleTag.start).at(-1);
        const url = resolveEcosiaUrl(link?.href ?? titleTag.attrs.href);
        if (url === undefined)
            continue;
        const title = elementText(region, titleTag) ?? link?.text ?? '';
        if (title.length === 0)
            continue;
        const descriptionTag = scanTags(region, (_tag, attrs) => attrs['data-test-id'] === 'web-result-description').at(0)
            ?? scanTags(region, (_tag, attrs) => attrs['data-test-id'] === 'result-description').at(0);
        const snippet = descriptionTag === undefined ? undefined : elementText(region, descriptionTag);
        sources.push({
            url,
            ...(title.length > 0 ? { title } : {}),
            ...(snippet !== undefined && snippet.length > 0 ? { snippet } : {}),
        });
    }
    return sources;
}
/** Parse Ecosia's server-rendered result page. Exported for contract tests. */
export function parseEcosia(html, limit) {
    const doc = stripNoise(html);
    const organic = parseEcosiaOrganic(doc, limit);
    if (organic.length > 0)
        return dedupeSources(organic);
    // Legacy/Bing-style markup: every result__a anchor is a WINDOW BOUNDARY even
    // when its href is unusable, so a rejected card's snippet cannot bleed into
    // the previous result's window.
    const candidates = anchors(doc)
        .filter(anchor => /(?:^|\s)result__a(?:$|\s)/.test(anchor.attrs.class ?? ''));
    const snippetTags = elementsByClass(doc, 'result__quote');
    const sources = [];
    for (let i = 0; i < candidates.length && sources.length < limit; i += 1) {
        const link = candidates[i];
        if (link === undefined)
            continue;
        const url = resolveEcosiaUrl(link.href);
        if (url === undefined)
            continue;
        // Pair each link with the snippet tag that follows it and precedes the
        // next result link — pairing the two lists by position mis-attributes
        // snippets whenever any result lacks one.
        const windowEnd = candidates[i + 1]?.start ?? doc.length;
        const snippetTag = snippetTags.find(tag => tag.start >= link.start && tag.start < windowEnd);
        const snippet = snippetTag === undefined ? undefined : elementText(doc, snippetTag);
        sources.push({
            url,
            ...(link.text.length > 0 ? { title: link.text } : {}),
            ...(snippet !== undefined && snippet.length > 0 ? { snippet } : {}),
        });
    }
    return dedupeSources(sources);
}
//# sourceMappingURL=ecosia.js.map