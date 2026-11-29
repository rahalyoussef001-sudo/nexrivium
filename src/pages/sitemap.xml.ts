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

const CANONICAL_CATEGORY_BY_SLUG: Record<string, string> = {
  'nte-guide-debutant': 'guides', 'mechanical-keyboard-guide-2026': 'hardware',
  'endfield-logistique': 'guides', 'once-human-stardust': 'guides',
  'best-pc-rpgs-2026': 'guides', 'windows-11-fps-optimization-guide': 'hardware',
  'nte-tier-list': 'guides', 'rtx-5080-5090-best-settings': 'hardware',
  'best-gaming-mice-2026': 'guides', 'best-pc-gaming-gear-2026': 'hardware',
  'gaming-industry-trends-2026': 'news', 'dlss-4-vs-fsr-4-frame-generation-showdown': 'hardware',
  'where-winds-meet-fps-guide': 'guides', 'unreal-engine-5-future': 'news',
  'oled-gaming-monitors-2026': 'hardware',
};

export const GET: APIRoute = async (context) => {
  const DB = (env as any).DB as D1Database;
  const site = context.site?.href ?? 'https://nexrivium.com/';

  try {
    const seen = new Set<string>();
    const urls: { loc: string; lastmod?: string }[] = [];
    const pushUrl = (loc: string, mod?: string) => {
      if (seen.has(loc)) return;
      seen.add(loc);
      urls.push(mod ? { loc, lastmod: mod } : { loc });
    };

    const { results: hubStats } = await DB.prepare(
      `SELECT LOWER(COALESCE(a.language, 'en')) AS lang, c.slug AS catSlug,
              MAX(COALESCE(a.updated_at, a.published_at)) AS latestMod
       FROM articles a JOIN categories c ON c.id=a.category_id
       WHERE a.draft=0 AND a.noindex=0
       GROUP BY LOWER(COALESCE(a.language, 'en')), c.slug`
    ).all<{ lang: string; catSlug: string; latestMod: string | null }>();

    const catModByLang = new Map<string, string>();
    const latestByLang = new Map<string, string>();
    let globalLatestMod = '';
    for (const row of hubStats) {
      const mod = lastmod(row.latestMod);
      catModByLang.set(`${row.lang}:${row.catSlug}`, mod);
      const prevLangMod = latestByLang.get(row.lang) || '';
      if (mod && mod > prevLangMod) latestByLang.set(row.lang, mod);
      if (mod && mod > globalLatestMod) globalLatestMod = mod;
    }

    pushUrl(site, latestByLang.get('en') || globalLatestMod);
    for (const path of ['about', 'authors', 'editorial-policy', 'review-methodology', 'legal-notice', 'privacy', 'games']) {
      pushUrl(`${site}${path}`, path === 'games' ? (latestByLang.get('en') || globalLatestMod) : undefined);
    }

    // Match authors/[slug].astro noindex rule: only index contributors with >=1 published English article
    const { results: authors } = await DB.prepare(
      `SELECT au.slug FROM authors au WHERE EXISTS
       (SELECT 1 FROM articles a WHERE a.author_id=au.id AND a.language='en' AND a.draft=0 AND a.noindex=0)`
    ).all<{ slug: string }>();
    for (const author of authors) pushUrl(`${site}authors/${encodeURIComponent(author.slug)}`);

    for (const c of CATEGORIES) {
      if (catModByLang.has(`en:${c}`)) {
        pushUrl(`${site}${c}`, catModByLang.get(`en:${c}`));
      }
    }

    for (const locale of NON_DEFAULT_LOCALES) {
      if (latestByLang.has(locale)) {
        const localeMod = latestByLang.get(locale)!;
        pushUrl(`${site}${locale}`, localeMod);
        pushUrl(`${site}${locale}/games`, localeMod);
      }
      for (const c of CATEGORIES) {
        if (catModByLang.has(`${locale}:${c}`)) {
          pushUrl(`${site}${locale}/${c}`, catModByLang.get(`${locale}:${c}`));
        }
      }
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
        if (!r.route_path && r.slug === 'endfield-pc-installation') {
          // /guides/endfield-pc-installation is a 302 regional router; canonical localized guides have route_path.
          continue;
        }
        const resolvedCat = !r.route_path && CANONICAL_CATEGORY_BY_SLUG[r.slug]
          ? CANONICAL_CATEGORY_BY_SLUG[r.slug]
          : r.catSlug;
        const loc = r.route_path ? new URL(r.route_path, site).href : `${site}${resolvedCat}/${r.slug}`;
        const mod = lastmod(r.updated_at || r.published_at);
        pushUrl(loc, mod);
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
