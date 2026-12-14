import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { getAdminCorsHeaders, verifyAdminRequest } from '../../../lib/server/security';

export const prerender = false;

function getCorsHeaders(req: Request) {
  return getAdminCorsHeaders(req, 'GET, POST, OPTIONS');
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
      if (theme.custom_css !== undefined) {
        if (typeof theme.custom_css !== 'string') throw new Error('Custom CSS must be a string');
        if (theme.custom_css.length > 16384) throw new Error('Custom CSS exceeds 16384 character limit');
        if (/[<>]/.test(theme.custom_css) || /@import\b/i.test(theme.custom_css) || /url\s*\(/i.test(theme.custom_css) || /expression\s*\(/i.test(theme.custom_css) || /<style/i.test(theme.custom_css)) {
          throw new Error('Custom CSS must not contain HTML, @import, url(), or expression()');
        }
      }
    }
    const now = new Date().toISOString();
    const ALLOWED_KEYS = new Set(['homepage_config', 'analytics_settings', 'theme_settings', 'afbooster_gaming_offers']);

    for (const [k, v] of Object.entries(body)) {
      if (!ALLOWED_KEYS.has(k)) throw new Error(`Unsupported settings key: ${k}`);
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
