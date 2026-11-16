import type { APIRoute } from 'astro';

/** Legacy path; canonical disclosure lives on the legal notice. */
export const GET: APIRoute = () =>
  new Response(null, {
    status: 301,
    headers: {
      Location: '/legal-notice#affiliate',
      'Cache-Control': 'public, max-age=86400',
    },
  });
