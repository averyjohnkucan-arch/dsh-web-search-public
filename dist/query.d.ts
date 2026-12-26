import type { WebSearchRequest, WebSearchSource } from '@deepseek-ai/dsh-web';
/** Relative publication window accepted by the DSH web-search seam. */
export type SearchRecency = 'day' | 'week' | 'month' | 'year';
/** One free-text term after recognized directives are removed. */
export interface QueryTerm {
    text: string;
    phrase?: boolean;
    negated?: boolean;
    group?: number;
}
/** One same-field OR chain parsed from explicit Boolean syntax (`intitle:a OR intitle:b`). */
export interface ConstraintOrGroup {
    field: ConstraintField;
    values: string[];
}
/** Parsed Google-style search query. */
export interface StructuredQuery {
    raw: string;
    text: string;
    terms: QueryTerm[];
    sites: string[];
    excludedSites: string[];
    inUrl: string[];
    excludedInUrl: string[];
    inTitle: string[];
    excludedInTitle: string[];
    inText: string[];
    excludedInText: string[];
    filetypes: string[];
    excludedFiletypes: string[];
    /** Explicit same-field OR chains between positive directives. */
    orGroups: ConstraintOrGroup[];
    after?: string;
    before?: string;
    lang?: string;
    hasDirectives: boolean;
    hasConstraints: boolean;
    /**
     * True when the query uses Boolean structure the flat constraint model
     * cannot represent exactly (parentheses, cross-field OR, negated OR
     * chains): engines receive the raw text unchanged and local constraint
     * filtering is skipped rather than rewriting the Boolean meaning.
     */
    verbatim: boolean;
}
/** Query-syntax features one public engine accepts. */
export interface QuerySyntax {
    phrases?: boolean;
    negation?: boolean;
    or?: boolean;
    site?: boolean;
    inUrl?: boolean;
    inTitle?: boolean;
    inText?: boolean;
    filetype?: boolean;
    dateRange?: boolean;
}
/** Full classic operator set used by Google-indexed public engines. */
export declare const GOOGLE_QUERY_SYNTAX: QuerySyntax;
/** DuckDuckGo HTML supports classic operators except absolute date bounds. */
export declare const DUCKDUCKGO_QUERY_SYNTAX: QuerySyntax;
/** Mojeek's compatible subset; other constraints are enforced after merge. */
export declare const MOJEEK_QUERY_SYNTAX: QuerySyntax;
/**
 * Return strict constraints an engine cannot enforce and the merged result
 * cannot verify from URL/title metadata.
 */
export declare function unsupportedQueryConstraints(query: StructuredQuery, syntax: QuerySyntax | undefined): string[];
/** Engine request; direct engine callers may omit the shared canonical parse. */
export interface PublicSearchRequest extends WebSearchRequest {
    readonly parsedQuery?: StructuredQuery;
    readonly recency?: SearchRecency;
}
/** Provider-normalized request shared by every engine and retry. */
export interface NormalizedPublicSearchRequest extends PublicSearchRequest {
    readonly parsedQuery: StructuredQuery;
}
/** Result of constraint filtering: kept sources, relaxed dimensions, and any dimension that emptied the result. */
export interface ConstraintFilterResult {
    sources: WebSearchSource[];
    /** Labels of positive dimensions relaxed under `relaxPositive`. */
    dropped: string[];
    /** Label of the constraint that excluded every returned source (reported, never silently relaxed). */
    emptiedBy?: string;
}
/** Constraint fields with local observable predicates (see {@link constraintDimensions}). */
export type ConstraintField = 'site' | 'inUrl' | 'inTitle' | 'inText' | 'filetype';
/** Normalize the public seam request once before retries and engine fan-out. */
export declare function normalizePublicSearchRequest(request: WebSearchRequest): NormalizedPublicSearchRequest;
/** Parse supported absolute date spellings into ISO `YYYY-MM-DD`. */
export declare function parseDateValue(value: string): string | undefined;
/** Parse Google-style directives while preserving unknown syntax as ordinary text. */
export declare function parseSearchQuery(raw: string): StructuredQuery;
/** Format one parsed query for an engine's supported operator syntax. */
export declare function formatQuery(query: StructuredQuery, syntax?: QuerySyntax): string;
/**
 * Build a public-engine query while demoting path-carrying `site:` and positive
 * `inurl:` constraints that otherwise zero-match across the scraper set.
 */
export declare function formatScraperQuery(query: string, parsedQuery: StructuredQuery | undefined, syntax?: QuerySyntax): string;
/** Options for {@link applyQueryConstraints}. */
export interface ConstraintFilterOptions {
    /**
     * Allow a positive filter that would erase every remaining source to relax
     * (reported in `dropped`) instead of returning an empty result. Explicit
     * user intent is otherwise honored strictly: relaxation is opt-in.
     * Negative filters (exclusions) are never relaxed either way.
     */
    readonly relaxPositive?: boolean;
}
/**
 * Apply each observable constraint independently. Negative filters are always
 * strict — an exclusion that matches every source is an empty answer, not a
 * reason to ignore the user, and is reported via `emptiedBy`. Positive filters
 * relax (with a report) only when `options.relaxPositive` is enabled; by
 * default an over-constrained positive filter empties the result honestly.
 * Verbatim (Boolean-structured) queries skip local filtering entirely.
 */
export declare function applyQueryConstraints(sources: readonly WebSearchSource[], query: StructuredQuery, options?: ConstraintFilterOptions): ConstraintFilterResult;
//# sourceMappingURL=query.d.ts.map