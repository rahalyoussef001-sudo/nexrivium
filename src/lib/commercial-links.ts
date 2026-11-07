/** Recognize our tracked offers without treating ordinary editorial links as ads. */
export function isCommercialLink(href: string, base: string): boolean {
  try {
    const url = new URL(href, base);
    if (!['http:', 'https:'].includes(url.protocol)) return false;
    return ['afb.nexrivium.com', 'afb.nexirivium.com'].includes(url.hostname)
      || ((url.origin === new URL(base).origin || url.hostname === 'nexrivium.com')
        && /^\/[a-z0-9-]+\/play\/?$/.test(url.pathname));
  } catch {
    return false;
  }
}

export function commercialRel(existing: string | null): string {
  const tokens = new Set((existing || '').toLowerCase().split(/\s+/).filter(Boolean));
  tokens.delete('opener');
  for (const value of ['sponsored', 'nofollow', 'noopener']) tokens.add(value);
  return [...tokens].join(' ');
}
