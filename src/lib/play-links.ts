/** Normalize legacy first-party links and partner links with a known game slug. */
export function playLink(href: string, gameSlug?: string): string {
  try {
    const url = new URL(href, 'https://nexrivium.com');
    if (url.hostname === 'nexrivium.com') {
      const match = url.pathname.match(/^\/go\/([a-z0-9-]+)\/?$/i);
      if (match) return `/${match[1]}/play${url.search}${url.hash}`;
    }
    if (['afb.nexrivium.com', 'afb.nexirivium.com'].includes(url.hostname)
      && gameSlug && /^[a-z0-9-]+$/.test(gameSlug)) {
      return `/${gameSlug}/play`;
    }
  } catch { /* Preserve unrelated or invalid URLs for existing validation. */ }
  return href;
}
