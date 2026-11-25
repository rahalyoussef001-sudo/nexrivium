import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { CATEGORIES } from '../lib/queries';
import { NON_DEFAULT_LOCALES } from '../lib/locales';

function xml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function lastmod(value?: string | null) {
  if (!value) return '';
  const iso = value.trim().replace(' ', 'T');
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?$/.test(iso)) {
    return /(?:Z|[+-]\d{2}:\d{2})$/.test(iso) ? iso.replace(/\.\d+(?=Z|[+-])/, '') : `${iso.replace(/\.\d+$/, '')}Z`;
  }
  return '';
}

const PAGE_SIZE = 500;

export const GET: APIRoute = async (context) => {
  const DB = (env as any).DB as D1Database;
  const site = context.site?.href ?? 'https://nexrivium.com/';

  try {
    const urls: { loc: string; lastmod?: string }[] = [{ loc: site }];
    for (const path of ['about', 'authors', 'editorial-policy', 'review-methodology', 'legal-notice', 'privacy', 'cookies', 'games']) {
      urls.push({ loc: `${site}${path}` });
    }

    const { results: authors } = await DB.prepare(
      `SELECT au.slug FROM authors au WHERE EXISTS
       (SELECT 1 FROM articles a WHERE a.author_id=au.id AND a.draft=0 AND a.noindex=0)`
    ).all<{ slug: string }>();
    for (const author of authors) urls.push({ loc: `${site}authors/${encodeURIComponent(author.slug)}` });
    for (const c of CATEGORIES) urls.push({ loc: `${site}${c}` });
    for (const locale of NON_DEFAULT_LOCALES) {
      urls.push({ loc: `${site}${locale}` });
      urls.push({ loc: `${site}${locale}/games` });
      for (const c of CATEGORIES) urls.push({ loc: `${site}${locale}/${c}` });
    }

    let offset = 0;
    while (true) {
      const { results } = await DB.prepare(
        `SELECT a.slug, a.route_path, a.updated_at, a.published_at, c.slug AS catSlug
         FROM articles a JOIN categories c ON c.id=a.category_id
         WHERE a.draft=0 AND a.noindex=0
         ORDER BY a.id ASC LIMIT ? OFFSET ?`
      ).bind(PAGE_SIZE, offset).all<{ slug: string; route_path: string | null; updated_at: string; published_at: string; catSlug: string }>();
      if (!results.length) break;
      for (const r of results) {
        const loc = r.route_path ? new URL(r.route_path, site).href : `${site}${r.catSlug}/${r.slug}`;
        const mod = lastmod(r.updated_at || r.published_at);
        urls.push(mod ? { loc, lastmod: mod } : { loc });
      }
      if (results.length < PAGE_SIZE) break;
      offset += PAGE_SIZE;
    }

    const body =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      urls
        .map((u) => `  <url><loc>${xml(u.loc)}</loc>${u.lastmod ? `<lastmod>${xml(u.lastmod)}</lastmod>` : ''}</url>`)
        .join('\n') +
      `\n</urlset>\n`;

    return new Response(body, {
      headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600' },
    });
  } catch (error) {
    console.error('sitemap.xml failed', error);
    return new Response('Sitemap temporarily unavailable', {
      status: 503,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Retry-After': '300',
        'Cache-Control': 'no-store',
      },
    });
  }
};
