import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { verifyAdminRequest } from '../../../../lib/server/security';
import { fetchGA4AnalyticsReport } from '../../../../lib/server/ga4-client';

export const prerender = false;

function getCorsHeaders(req: Request) {
  const origin = req.headers.get('origin') || '';
  const allowedOrigins = [
    'https://nexrivium.com',
    'https://www.nexrivium.com',
    'http://localhost:4321',
    'http://localhost:8787',
    'http://127.0.0.1:4321',
    'http://127.0.0.1:8787',
  ];
  const allowOrigin =
    allowedOrigins.includes(origin) || origin.endsWith('.nexrivium.com')
      ? origin
      : 'https://nexrivium.com';

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token, X-MCP-Key',
    Vary: 'Origin',
  };
}

export const OPTIONS: APIRoute = async ({ request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(request) });
};

export const GET: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);

  if (!await verifyAdminRequest(request, env as any)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }

  try {
    const url = new URL(request.url);
    const range = url.searchParams.get('range') || '30d';
    const startDate = url.searchParams.get('startDate') || undefined;
    const endDate = url.searchParams.get('endDate') || undefined;
    const propertyId = url.searchParams.get('propertyId') || undefined;

    const report = await fetchGA4AnalyticsReport({
      range,
      startDate,
      endDate,
      propertyId,
    });

    return new Response(JSON.stringify({ success: true, ...report }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        ...corsHeaders,
      },
    });
  } catch (err: any) {
    console.error('GA4 Analytics API Error:', err);
    return new Response(
      JSON.stringify({
        success: false,
        error: err.message || 'Failed to fetch GA4 analytics',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );
  }
};
