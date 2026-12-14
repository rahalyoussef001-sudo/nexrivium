import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { toIso8601 } from '../lib/seo';
import { CANONICAL_CATEGORY_BY_SLUG } from '../lib/util';

const esc = (s: string) =>
  (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async (context) => {
  const DB = (env as any).DB as D1Database;
  const site = context.site?.href ?? 'https://nexrivium.com/';
  const { results } = await DB.prepare(
    `SELECT a.slug, a.route_path, a.title, a.dek, a.published_at, a.updated_at, c.slug AS catSlug
     FROM articles a JOIN categories c ON c.id=a.category_id
     WHERE a.draft=0 AND a.noindex=0 AND a.language='en' ORDER BY a.published_at DESC, a.id DESC LIMIT 30`
  ).all<{ slug: string; route_path?: string; title: string; dek: string; published_at: string; updated_at?: string; catSlug: string }>();

  const items = results
    .filter((r: any) => !(!r.route_path && r.slug === 'endfield-pc-installation'))
    .map((r: any) => {
      const resolvedCat = !r.route_path && CANONICAL_CATEGORY_BY_SLUG[r.slug] ? CANONICAL_CATEGORY_BY_SLUG[r.slug] : r.catSlug;
      const link = r.route_path ? new URL(r.route_path, site).href : `${site}${resolvedCat}/${r.slug}`;
      const iso = toIso8601(r.published_at || r.updated_at);
      const parsedDate = iso ? new Date(iso) : null;
      const pub = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toUTCString() : '';
      return `    <item>\n      <title>${esc(r.title)}</title>\n      <link>${esc(link)}</link>\n      <guid>${esc(link)}</guid>\n      <description>${esc(r.dek)}</description>\n      ${pub ? `<pubDate>${pub}</pubDate>` : ''}\n    </item>`;
    })
    .join('\n');

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0"><channel>\n` +
    `  <title>Nexrivium</title>\n  <link>${esc(site)}</link>\n  <description>Guides, news, reviews and hardware benchmarks for live-service desktop PC games.</description>\n  <language>en</language>\n` +
    items +
    `\n</channel></rss>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600' },
  });
};
