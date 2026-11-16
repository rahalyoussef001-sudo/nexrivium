/** Gate “Nexrivium Tested” and similar claims on measurable evidence in the article. */

const TESTED_CLAIM = /nexrivium\s+tested/i;
const MEASUREMENT_HINT = /\b(?:we measured|our (?:test|benchmark|lab)|test protocol|sample size|measured (?:latency|fps|input)|retest(?:ed)?)\b/i;
const MEASUREMENT_VALUE = /\d+(?:[.,]\d+)?\s*(?:ms|hz|fps|%|db)\b/i;
const NOT_A_TEST = /\b(?:not a (?:nexrivium )?(?:hardware )?benchmark|not (?:an? )?(?:nexrivium )?hardware (?:test|benchmark)|theoretical (?:calculations?|waiting|arithmetic)|specification-based)\b/i;

export function plainEditorialText(html = ''): string {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

/** True when the body claims a real Nexrivium measurement, not a spec explainer. */
export function hasMeasuredEvidence(html = ''): boolean {
  const text = plainEditorialText(html);
  if (NOT_A_TEST.test(text)) return false;
  return MEASUREMENT_HINT.test(text) && MEASUREMENT_VALUE.test(text);
}

/** Hide unverified “Nexrivium Tested” cover credits; keep real photo credits. */
export function displayCoverSource(coverSource?: string | null, html = ''): string | null {
  if (!coverSource?.trim()) return null;
  if (TESTED_CLAIM.test(coverSource) && !hasMeasuredEvidence(html)) return null;
  return coverSource.trim();
}

/** Brand social handles must not appear as personal author sameAs. */
export function personalAuthorSameAs(twitter?: string | null): string[] {
  if (!twitter) return [];
  const handle = String(twitter).trim().replace(/^@/, '');
  if (!handle || /^nexrivium$/i.test(handle)) return [];
  return [`https://twitter.com/${handle}`];
}
