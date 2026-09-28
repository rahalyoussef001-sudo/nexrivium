import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { CATEGORIES } from '../lib/queries';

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
      `SELECT a.slug, a.title, a.dek, c.name AS catName FROM articles a JOIN categories c ON c.id=a.category_id
       WHERE c.slug=? AND a.draft=0 AND a.noindex=0 ORDER BY a.published_at DESC`
    ).bind(cat).all<{ slug: string; title: string; dek: string; catName: string }>();
    if (!results.length) continue;
    lines.push(`## ${results[0].catName}`);
    for (const r of results) {
      lines.push(`- [${r.title}](${site}${cat}/${r.slug})${r.dek ? `: ${r.dek}` : ''}`);
    }
    lines.push('');
  }
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600', 'X-Robots-Tag': 'noindex' },
  });
};
