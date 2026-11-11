import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { verifyAdminRequest } from '../../../lib/server/security';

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

// GET /api/admin/campaigns - List all sponsored campaigns & available games/articles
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
    // 1. Fetch campaigns from site_settings
    const row = await db
      .prepare('SELECT value FROM site_settings WHERE key = "sponsored_campaigns"')
      .first<{ value: string }>();

    let campaigns: any[] = [];
    if (row?.value) {
      const parsed = JSON.parse(row.value);
      campaigns = Array.isArray(parsed) ? parsed : (parsed.campaigns || []);
    }

    // 2. Fetch available tracking links for slug selection
    const linksRow = await db.prepare('SELECT slug, title FROM tracking_links WHERE active = 1').all();

    // 3. Fetch top articles for targeting dropdown
    const articlesRow = await db.prepare('SELECT a.slug, a.title, c.slug AS category FROM articles a JOIN categories c ON c.id = a.category_id LIMIT 50').all().catch(() => ({ results: [] }));

    return new Response(JSON.stringify({
      success: true,
      campaigns,
      availableLinks: linksRow.results || [],
      availableArticles: articlesRow.results || []
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Failed to list campaigns' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};

// POST /api/admin/campaigns - Create or update a sponsored campaign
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

    // Read current campaigns
    const row = await db
      .prepare('SELECT value FROM site_settings WHERE key = "sponsored_campaigns"')
      .first<{ value: string }>();

    let campaigns: any[] = [];
    if (row?.value) {
      const parsed = JSON.parse(row.value);
      campaigns = Array.isArray(parsed) ? parsed : (parsed.campaigns || []);
    }

    const id = body.id || `sc_${Date.now()}_${crypto.randomUUID().slice(0, 5)}`;
    const newCampaign = {
      id,
      name: String(body.name || body.title || 'Campagne Sponsorisée').trim(),
      type: body.type || 'banner_leaderboard', // banner_leaderboard, banner_sidebar, popup_interstitial
      title: String(body.title || '').trim(),
      description: String(body.description || '').trim(),
      badge: String(body.badge || 'SPONSORED PARTNER').trim(),
      image_url: String(body.image_url || '').trim(),
      cta_text: String(body.cta_text || 'PLAY NOW ↗').trim(),
      tracking_slug: String(body.tracking_slug || 'nte').trim().toLowerCase(),
      target_placement: body.target_placement || 'all_site', // home_only, all_articles, category_only, specific_articles, all_site
      target_category: String(body.target_category || '').trim(),
      target_slugs: Array.isArray(body.target_slugs) ? body.target_slugs : (typeof body.target_slugs === 'string' ? body.target_slugs.split(',').map((s: string) => s.trim()).filter(Boolean) : []),
      active: body.active !== undefined ? !!body.active : true,
      updated_at: new Date().toISOString()
    };

    const existingIndex = campaigns.findIndex((c: any) => c.id === id);
    if (existingIndex >= 0) {
      campaigns[existingIndex] = { ...campaigns[existingIndex], ...newCampaign };
    } else {
      campaigns.unshift(newCampaign);
    }

    const now = new Date().toISOString();
    await db
      .prepare(`
        INSERT INTO site_settings (key, value, updated_at)
        VALUES ('sponsored_campaigns', ?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
      `)
      .bind(JSON.stringify(campaigns), now)
      .run();

    return new Response(JSON.stringify({
      success: true,
      message: 'Sponsored campaign saved and deployed live on edge',
      campaign: newCampaign
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Failed to save campaign' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};

// DELETE /api/admin/campaigns - Delete a campaign by id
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
    const id = url.searchParams.get('id');

    if (!id) {
      return new Response(JSON.stringify({ error: 'Missing id parameter' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    const row = await db
      .prepare('SELECT value FROM site_settings WHERE key = "sponsored_campaigns"')
      .first<{ value: string }>();

    let campaigns: any[] = [];
    if (row?.value) {
      const parsed = JSON.parse(row.value);
      campaigns = Array.isArray(parsed) ? parsed : (parsed.campaigns || []);
    }

    campaigns = campaigns.filter((c: any) => c.id !== id);

    const now = new Date().toISOString();
    await db
      .prepare(`
        INSERT INTO site_settings (key, value, updated_at)
        VALUES ('sponsored_campaigns', ?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
      `)
      .bind(JSON.stringify(campaigns), now)
      .run();

    return new Response(JSON.stringify({
      success: true,
      message: 'Campaign deleted successfully'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Failed to delete campaign' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};
