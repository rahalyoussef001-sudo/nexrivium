/** Only an explicit editorial approval can authorize a “Nexrivium Tested” credit. */

const TESTED_CLAIM = /nexrivium\s+tested/i;
export interface MeasurementApproval {
  approved: true;
  reviewedBy: string;
  reviewedAt: string;
  protocolUrl: string;
  resultsUrl: string;
}

// Add an article's exact route only after a human has checked the linked protocol
// and results. Article prose and imported D1 fields cannot grant approval.
// No existing measurement has been certified by this change.
export const measurementApprovals: Readonly<Record<string, MeasurementApproval>> = {};

export function plainEditorialText(html = ''): string {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Approval metadata is required; textual claims alone are never evidence. */
export function hasMeasuredEvidence(approval?: MeasurementApproval): boolean {
  return approval?.approved === true
    && !!approval.reviewedBy?.trim()
    && Number.isFinite(Date.parse(approval.reviewedAt))
    && /^(?:https:\/\/|\/(?!\/))\S+$/.test(approval.protocolUrl)
    && /^(?:https:\/\/|\/(?!\/))\S+$/.test(approval.resultsUrl);
}

/** Hide unverified “Nexrivium Tested” cover credits; keep real photo credits. */
export function displayCoverSource(coverSource?: string | null, approval?: MeasurementApproval): string | null {
  if (!coverSource?.trim()) return null;
  if (TESTED_CLAIM.test(coverSource) && !hasMeasuredEvidence(approval)) return null;
  return coverSource.trim();
}

/** Brand social handles must not appear as personal author sameAs. */
export function personalAuthorSameAs(twitter?: string | null): string[] {
  if (!twitter) return [];
  const handle = String(twitter).trim().replace(/^@/, '');
  if (!handle || /^nexrivium$/i.test(handle)) return [];
  return [`https://twitter.com/${handle}`];
}
