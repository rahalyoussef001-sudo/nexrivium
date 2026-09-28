import type { APIRoute } from 'astro';

export const GET: APIRoute = (context) => {
  const site = context.site?.href ?? 'https://nexrivium.com/';
  const body = [
    '# AI Search & GEO Crawlers',
    'User-agent: GPTBot',
    'Allow: /',
    'Disallow: /admin*',
    'Disallow: /api/admin*',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    'Disallow: /admin*',
    'Disallow: /api/admin*',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    'Disallow: /admin*',
    'Disallow: /api/admin*',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    'Disallow: /admin*',
    'Disallow: /api/admin*',
    '',
    '# Scrapers Disallowed',
    'User-agent: Bytespider',
    'Disallow: /',
    '',
    'User-agent: CCBot',
    'Disallow: /',
    '',
    '# General Crawlers',
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin*',
    'Disallow: /api/admin*',
    '',
    `Sitemap: ${site.endsWith('/') ? site : site + '/'}sitemap.xml`,
  ].join('\n');
  return new Response(body + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600' },
  });
};
