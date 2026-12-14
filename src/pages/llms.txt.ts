import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { CATEGORIES } from '../lib/queries';
import { CANONICAL_CATEGORY_BY_SLUG } from '../lib/util';

// llms.txt — plan lisible par les IA (GEO). Liste les contenus clés par catégorie.
export const GET: APIRoute = async (context) => {
  const DB = (env as any).DB as D1Database;
  const site = context.site?.href ?? 'https://nexrivium.com/';
  const lines: string[] = [
    '# Nexrivium',
    '',
    '> PC gaming guides, game overviews and hardware explainers. Article scope and sources distinguish researched information from measured results.',
    '',
    '## Editorial information',
    `- [About Nexrivium](${site}about)`,
    `- [Editorial policy](${site}editorial-policy)`,
    `- [Review and testing methodology](${site}review-methodology)`,
    `- [Contributors](${site}authors)`,
    '- Published articles may include affiliate links. Product availability varies by country and platform.',
    '',
  ];
  for (const cat of CATEGORIES) {
    const { results } = await DB.prepare(
      `SELECT a.slug, a.title, a.dek, a.route_path, c.name AS catName, c.slug AS catSlug
       FROM articles a JOIN categories c ON c.id=a.category_id
       WHERE c.slug=? AND a.language='en' AND a.draft=0 AND a.noindex=0 ORDER BY a.published_at DESC`
    ).bind(cat).all<{ slug: string; title: string; dek: string; route_path: string | null; catName: string; catSlug: string }>();
    if (!results.length) continue;
    lines.push(`## ${results[0].catName}`);
    for (const r of results) {
      if (!r.route_path && r.slug === 'endfield-pc-installation') continue;
      const resolvedCat = !r.route_path && CANONICAL_CATEGORY_BY_SLUG[r.slug] ? CANONICAL_CATEGORY_BY_SLUG[r.slug] : r.catSlug;
      const path = r.route_path || `/${resolvedCat}/${r.slug}`;
      const href = new URL(path, site).href;
      lines.push(`- [${r.title}](${href})${r.dek ? `: ${r.dek}` : ''}`);
    }
    lines.push('');
  }
  const { results: langCounts } = await DB.prepare(
    `SELECT a.language, COUNT(*) AS count
     FROM articles a
     WHERE a.draft=0 AND a.noindex=0 AND a.language <> 'en'
     GROUP BY a.language
     ORDER BY count DESC, a.language ASC`
  ).all<{ language: string; count: number }>();
  if (langCounts.length > 0) {
    lines.push('## Localized editions');
    lines.push(
      `Published guides and game overviews are also available in ${langCounts.length} additional languages (` +
      langCounts.map((l) => `${l.language}: ${l.count}`).join(', ') +
      '), served under `/<lang>/<category>/<slug>`.'
    );
    lines.push('');
  }
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600', 'X-Robots-Tag': 'noindex' },
  });
};
