import { writeFile } from 'node:fs/promises';
const base = 'https://nexrivium.com';
const paths = ['/articles/articles/best-gaming-mice-2026.html', '/articles/mechanical-keyboard-guide-2026.html', '/guides', '/hardware', '/reviews', '/guides/arknights-endfield-complete-guide', '/guides/where-winds-meet-martial-arts-combat-mastery', '/hardware/best-budget-gaming-monitors-under-300', '/hardware/hags-rebar-ryzen-x3d-1percent-lows', '/hardware/oled-gaming-monitors-2026', '/guides/once-human-stardust', '/hardware/rtx-5080-5090-best-settings', '/guides/once-human-endgame-weapon-calibration-guide', '/guides/nte-tier-list'];
const sitemapResponse = await fetch(base + '/sitemap.xml');
const sitemap = await sitemapResponse.text();
const results = await Promise.all(paths.map(async path => {
  const response = await fetch(base + path, { redirect: 'manual' });
  const html = await response.text();
  const tag = html.match(/<meta\b[^>]*name="robots"[^>]*>/i)?.[0];
  return { path, status: response.status, location: response.headers.get('location'), title: html.match(/<title>(.*?)<\/title>/s)?.[1], description: html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]*)"/i)?.[1], canonical: html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]*)"/i)?.[1], robots: tag, inSitemap: sitemap.includes(`<loc>${base}${path}</loc>`), internalLinks: [...new Set([...html.matchAll(/href="(\/(?:guides|hardware|reviews)(?:\/[^"?#]*)?)"/g)].map(m => m[1]))] };
}));
await writeFile('audits/nexrivium/gsc/2026-10-07/live-verification.json', JSON.stringify({ checkedAt: new Date().toISOString(), sitemapStatus: sitemapResponse.status, results }, null, 2));
console.log(JSON.stringify(results.map(({internalLinks, ...r}) => r), null, 2));
