import type { APIRoute } from 'astro';
import { searchArticles } from '../../lib/queries';
import { loadAfboosterOffers, offerVisibilitySlugs } from '../../lib/offer-geo';
import { resolveEditorialMedia } from '../../lib/editorial-media';
import { env } from 'cloudflare:workers';

export const GET: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim().slice(0, 80);

  if (!q) {
    return new Response(JSON.stringify({ results: [] }), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  }

  try {
    const DB = (env as any).DB as D1Database;
    const country = request.headers.get('cf-ipcountry') || (request as any).cf?.country || 'XX';
    const availableGames = offerVisibilitySlugs(await loadAfboosterOffers(DB), country);
    const rawResults: any[] = await searchArticles(DB, q, 10, availableGames);
    
    // Format results cleanly for live search
    const results = rawResults.map(r => {
      const media = resolveEditorialMedia(r, r.gameSlug);
      return {
        id: r.id,
        slug: r.slug,
        title: r.title,
        dek: r.dek || '',
        cover: media?.src || r.cover || '/assets/logo.png',
        catSlug: r.catSlug,
        catName: r.catName,
        reading_time: r.reading_time || 5,
        rating: r.rating || null,
        url: r.url || `/${r.catSlug}/${r.slug}`
      };
    });

    return new Response(JSON.stringify({ results }), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    });
  } catch (error: any) {
    console.error('Search API error:', error);
    return new Response(JSON.stringify({ error: 'Search error', results: [] }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
