/**
 * Shared anonymous HTML fetch used by the credential-free engines.
 * @module @hy-sde-org/dsh-web-search-public/engines/http
 */
/** Maximum decoded response bytes accepted from one plain-fetch engine request. */
export declare const MAX_HTML_BYTES: number;
/**
 * Decode an HTML body honoring the declared charset (Content-Type header,
 * then, for HTML or untyped bodies, a cheap `<meta charset>` sniff), falling
 * back to UTF-8. A JSON/text payload quoting a `<meta charset>` tag is never
 * re-decoded from that quoted markup.
 */
export declare function decodeHtmlBody(bytes: Uint8Array, contentType: string | null): string;
/** Read one response body without buffering more than {@link MAX_HTML_BYTES}. */
export declare function readHtmlResponse(response: Response): Promise<string>;
/**
 * A fetched response: body text plus the classification inputs (status,
 * `cf-mitigated` and `content-type` headers) the challenge scanner needs.
 */
export interface FetchedHtml {
    html: string;
    status: number;
    /** `cf-mitigated` header value, or `null` when the response had none. */
    cfMitigated: string | null;
    /** `content-type` header value, or `null` when the response had none. */
    contentType: string | null;
}
export interface FetchHtmlOptions {
    url: string;
    method?: 'GET' | 'POST';
    /** Form-encoded request body (POST only). */
    body?: string;
    /** Extra headers merged over the base set. */
    headers?: Readonly<Record<string, string>>;
    userAgent: string;
    signal?: AbortSignal | undefined;
}
/**
 * Fetch and return the response body text plus classification metadata.
 * Redirects are rejected before any `Location` target is contacted (the
 * web-package AGENTS.md rule). The body is read BEFORE status is judged so
 * callers can classify non-2xx pages (challenge walls are non-2xx bodies):
 * use {@link isOkStatus} and the engines/challenge.ts scanner on the
 * returned {@link FetchedHtml}; a plain non-2xx without challenge evidence
 * fails with an {@link EngineSearchFailure} carrying the status (4xx
 * hard-blocks that engine, 5xx is retryable). Redirect rejections and network
 * failures propagate as `TypeError`s — the provider's legacy signatures
 * classify them as retryable transport problems.
 */
export declare function fetchHtml(options: FetchHtmlOptions): Promise<FetchedHtml>;
/** Whether a response status counts as successful (2xx). */
export declare function isOkStatus(status: number): boolean;
//# sourceMappingURL=http.d.ts.map