import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { CATEGORIES } from '../lib/queries';

export const GET: APIRoute = async (context) => {
  const DB = (env as any).DB as D1Database;
  const site = context.site?.href ?? 'https://nexrivium.com/';
  const { results } = await DB.prepare(
    `SELECT a.slug, a.route_path, a.updated_at, a.published_at, c.slug AS catSlug
     FROM articles a JOIN categories c ON c.id=a.category_id WHERE a.draft=0 AND a.noindex=0`
  ).all<{ slug: string; route_path: string | null; updated_at: string; published_at: string; catSlug: string }>();

  const urls: { loc: string; lastmod?: string }[] = [{ loc: site }];
  for (const path of ['about', 'authors', 'editorial-policy', 'review-methodology']) {
    urls.push({ loc: `${site}${path}` });
  }
  const { results: authors } = await DB.prepare(
    `SELECT au.slug FROM authors au WHERE EXISTS
     (SELECT 1 FROM articles a WHERE a.author_id=au.id AND a.draft=0 AND a.noindex=0)`
  ).all<{ slug: string }>();
  for (const author of authors) urls.push({ loc: `${site}authors/${encodeURIComponent(author.slug)}` });
  for (const c of CATEGORIES) urls.push({ loc: `${site}${c}` });
  for (const r of results) {
    urls.push({ loc: r.route_path ? new URL(r.route_path,site).href : `${site}${r.catSlug}/${r.slug}`, lastmod: r.updated_at || r.published_at });
  }

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
      .join('\n') +
    `\n</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600' },
  });
};
