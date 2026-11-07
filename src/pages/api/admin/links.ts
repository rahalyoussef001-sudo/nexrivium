import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { verifyAdminRequest } from '../../../lib/server/security';
import { normalizeAfboosterTrackingUrl } from '../../../lib/offer-geo';

export const prerender = false;

function getCorsHeaders(req: Request) {
  const origin = req.headers.get('origin') || '';
  const allowedOrigins = [
    'https://nexrivium.com',
    'https://www.nexrivium.com',
    'http://localhost:4321',
    'http://localhost:8787',
    'http://127.0.0.1:4321',
    'http://127.0.0.1:8787'
  ];
  const allowOrigin = (allowedOrigins.includes(origin) || origin.endsWith('.nexrivium.com'))
    ? origin
    : 'https://nexrivium.com';

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token, X-MCP-Key',
    'Vary': 'Origin'
  };
}

export const OPTIONS: APIRoute = async ({ request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(request) });
};

// GET /api/admin/links - List all tracking links with metrics
export const GET: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);

  if (!await verifyAdminRequest(request, env as any)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const db = (env as any).DB as D1Database | undefined;
  if (!db) {
    return new Response(JSON.stringify({ error: 'Database unavailable' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  try {
    const rows = await db
      .prepare(`
        SELECT
          l.id,
          l.slug,
          l.destination_url,
          l.title,
          l.active,
          l.created_at,
          COUNT(c.id) as clicks_count,
          SUM(CASE WHEN c.converted = 1 THEN 1 ELSE 0 END) as conversions_count
        FROM tracking_links l
        LEFT JOIN click_logs c ON l.slug = c.link_slug
        GROUP BY l.id
        ORDER BY l.id DESC
      `)
      .all();

    return new Response(JSON.stringify({
      success: true,
      links: rows.results || []
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Failed to list links' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};

// POST /api/admin/links - Create or update a tracking link
export const POST: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);

  if (!await verifyAdminRequest(request, env as any)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const db = (env as any).DB as D1Database | undefined;
  if (!db) {
    return new Response(JSON.stringify({ error: 'Database unavailable' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  try {
    const body = await request.json<Record<string, any>>();
    let slug = String(body.slug || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    const destinationUrl = String(body.destinationUrl || body.destination_url || '').trim();
    const title = String(body.title || slug).trim();
    const active = body.active !== undefined ? (body.active ? 1 : 0) : 1;
    const now = new Date().toISOString();

    if (!slug || !destinationUrl) {
      return new Response(JSON.stringify({ error: 'Slug and destination URL are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }
    let parsedDestination: URL;
    try {
      parsedDestination = new URL(destinationUrl);
    } catch {
      return new Response(JSON.stringify({ error: 'Destination URL must be an absolute URL' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }
    if (!['https:', 'http:'].includes(parsedDestination.protocol)) {
      return new Response(JSON.stringify({ error: 'Only HTTP(S) destination URLs are allowed' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    const canonicalDestination = normalizeAfboosterTrackingUrl(parsedDestination.toString());

    // Insert or update on conflict of slug
    await db
      .prepare(`
        INSERT INTO tracking_links (slug, destination_url, title, active, created_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(slug) DO UPDATE SET
          destination_url = excluded.destination_url,
          title = excluded.title,
          active = excluded.active
      `)
      .bind(slug, canonicalDestination, title, active, now)
      .run();

    return new Response(JSON.stringify({
      success: true,
      message: `Link /${slug}/play saved successfully`,
      link: { slug, destination_url: canonicalDestination, title, active }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Failed to save link' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};

// DELETE /api/admin/links - Delete a tracking link by id or slug
export const DELETE: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);

  if (!await verifyAdminRequest(request, env as any)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const db = (env as any).DB as D1Database | undefined;
  if (!db) {
    return new Response(JSON.stringify({ error: 'Database unavailable' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  try {
    const url = new URL(request.url);
    const slug = url.searchParams.get('slug');
    const id = url.searchParams.get('id');

    if (!slug && !id) {
      return new Response(JSON.stringify({ error: 'Missing slug or id parameter' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (id) {
      await db.prepare('DELETE FROM tracking_links WHERE id = ?').bind(Number(id)).run();
    } else if (slug) {
      await db.prepare('DELETE FROM tracking_links WHERE slug = ?').bind(slug).run();
    }

    return new Response(JSON.stringify({ success: true, message: 'Link deleted successfully' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Failed to delete link' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};
