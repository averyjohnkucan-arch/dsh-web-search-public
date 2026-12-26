/**
 * Challenge detection harmonized with the upstream harness fork's
 * anti-false-positive rule (`@deepseek-ai/dsh-web` `scanChallengePage`),
 * keeping this package's stronger structural DOM detectors on top.
 *
 * Evidence tiers, first match wins:
 * 1. A `cf-mitigated: challenge` response header — trusted on ANY status.
 * 2. A live `<input name="js_challenge">` form field — trusted on ANY status,
 *    size-gated (see {@link CHALLENGE_PAGE_MAX_CHARS}).
 * 3. Vendor text markers (`_cf_chl_opt`, `captcha-delivery.com`, `px-captcha`,
 *    "blocked by network security") — trusted ONLY on non-2xx responses,
 *    because on a 2xx page those strings also appear in ordinary articles that
 *    quote them (or embed a widget carrying their name).
 * 4. This package's structural DOM detectors (widgets, challenge scripts,
 *    anomaly forms, retry navigations) — trusted on ANY status; the engine
 *    chains additionally require zero organic results before failing a page,
 *    which keeps a 2xx results page that merely echoes query text accepted.
 *
 * The form check is size-gated because a challenge interstitial carries no
 * content — a larger page is a real document, not a wall. Only HTML content
 * types are scanned when the content type is known; `undefined` means the
 * caller could not know (browser-rendered payloads are HTML by construction).
 * @module @hy-sde-org/dsh-web-search-public/engines/challenge
 */
type ChallengeKind = 'javascript' | 'challenge';
/** Where a challenge verdict's evidence came from. */
export type ChallengeSource = 'cf-mitigated-header' | 'challenge-form' | 'page-marker' | 'dom-marker';
/** A named challenge classification: which protection and what evidence. */
export interface ChallengeVerdict {
    readonly protection: string;
    readonly source: ChallengeSource;
}
/** Status/header-aware input for the harmonized scan. */
export interface ChallengePageInput {
    readonly status: number;
    readonly body: string;
    /** `cf-mitigated` header: `null` when absent, `undefined` when unknown. */
    readonly cfMitigated?: string | null;
    /** `content-type` header: `null` when absent, `undefined` when unknown. */
    readonly contentType?: string | null;
}
/** A fetched/loaded page (`html` field) as accepted by {@link challengePageInput}. */
interface PageLike {
    readonly html: string;
    readonly status: number;
    readonly cfMitigated?: string | null;
    readonly contentType?: string | null;
}
/** Bodies larger than this skip the live-form check (a real document, not an interstitial). */
export declare const CHALLENGE_PAGE_MAX_CHARS: number;
/**
 * Adapt a fetched or loaded page to a scan input, preserving the distinction
 * between a known-absent header (`null`, not scanned) and an unknown one
 * (`undefined`, scanned — browser-rendered payloads are HTML by construction).
 */
export declare function challengePageInput(page: PageLike): ChallengePageInput;
/**
 * The fork-harmonized anti-false-positive scan: response header, live
 * challenge form, then vendor text markers gated to non-2xx responses.
 * Structural DOM evidence is deliberately NOT part of this scan — engine
 * chains layer it separately (with a zero-results guard) via
 * {@link classifyChallengeResponse}.
 */
export declare function scanChallengePage(input: ChallengePageInput): ChallengeVerdict | undefined;
/**
 * Full classification for engine chains: the harmonized scan plus this
 * package's structural DOM detectors. Callers that parse results must gate
 * challenge failures on zero organic results (the engine contract).
 */
export declare function classifyChallengeResponse(input: ChallengePageInput): ChallengeVerdict | undefined;
/**
 * Classify recognized challenge markup without interpreting echoed query text.
 * @param html Search response HTML.
 * @returns The challenge kind, or `undefined` when no structural evidence exists.
 */
export declare function classifyChallengePage(html: string): ChallengeKind | undefined;
/** Human-readable verdict for failure messages, e.g. `Cloudflare via page marker`. */
export declare function describeChallenge(verdict: ChallengeVerdict): string;
export {};
//# sourceMappingURL=challenge.d.ts.map