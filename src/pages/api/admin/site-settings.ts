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
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token, X-MCP-Key',
    'Vary': 'Origin'
  };
}

export const OPTIONS: APIRoute = async ({ request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(request) });
};

// GET /api/admin/site-settings - Read settings
export const GET: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);

  if (!await verifyAdminRequest(request, env as any)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const db = (env as any).DB as D1Database;
  if (!db) {
    return new Response(JSON.stringify({ error: 'Database unavailable' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const rows = await db.prepare('SELECT key, value, updated_at FROM site_settings').all();
  const settings: Record<string, any> = {};

  for (const r of rows.results || []) {
    try {
      settings[(r as any).key] = JSON.parse((r as any).value);
    } catch {
      settings[(r as any).key] = (r as any).value;
    }
  }

  return new Response(JSON.stringify({ success: true, settings }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...corsHeaders }
  });
};

// POST /api/admin/site-settings - Save settings
export const POST: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);

  if (!await verifyAdminRequest(request, env as any)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const db = (env as any).DB as D1Database;
  try {
    const body = await request.json<Record<string, any>>();
    if (!body || Array.isArray(body) || typeof body !== 'object') throw new Error('Settings must be an object');
    if (body.theme_settings) {
      const theme = typeof body.theme_settings === 'string' ? JSON.parse(body.theme_settings) : body.theme_settings;
      if (theme.accent_color && !/^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(theme.accent_color)) throw new Error('Invalid accent color');
      if (theme.custom_css && (typeof theme.custom_css !== 'string' || /[<>]/.test(theme.custom_css))) throw new Error('Custom CSS must not contain HTML');
    }
    const now = new Date().toISOString();

    for (const [k, v] of Object.entries(body)) {
      const valStr = typeof v === 'string' ? v : JSON.stringify(v);
      await db
        .prepare('INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at')
        .bind(k, valStr, now)
        .run();
    }

    return new Response(JSON.stringify({ success: true, message: 'Settings saved and deployed live to edge' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Failed to save settings' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};
