import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { constantTimeEqual, createAdminSession, getBearerToken, verifyAdminSession } from '../../../lib/server/security';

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

// GET /api/admin/auth - Verify existing session token
export const GET: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);
  const masterPassword = (env as any).ADMIN_PASSWORD;
  const sessionSecret = (env as any).ADMIN_SESSION_SECRET || masterPassword;

  if (!masterPassword) {
    return new Response(JSON.stringify({ error: 'ADMIN_PASSWORD not configured on server' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const candidate = getBearerToken(request) || request.headers.get('x-admin-token') || '';

  if (candidate && await verifyAdminSession(candidate, sessionSecret)) {
    return new Response(JSON.stringify({ success: true, authenticated: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  return new Response(JSON.stringify({ error: 'Unauthorized' }), {
    status: 401,
    headers: { 'Content-Type': 'application/json', ...corsHeaders }
  });
};

// POST /api/admin/auth - Authenticate with password
export const POST: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);
  const masterPassword = (env as any).ADMIN_PASSWORD;
  const sessionSecret = (env as any).ADMIN_SESSION_SECRET || masterPassword;

  if (!masterPassword) {
    return new Response(JSON.stringify({ error: 'ADMIN_PASSWORD not configured on server' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  try {
    const body = await request.json<Record<string, any>>();
    const inputPassword = String(body.password || '').trim();

    if (!inputPassword) {
      return new Response(JSON.stringify({ error: 'Password required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (await constantTimeEqual(inputPassword, masterPassword)) {
      const token = await createAdminSession(sessionSecret);
      return new Response(JSON.stringify({
        success: true,
        message: 'Authentication successful',
        token,
        expires_in: 3600
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    return new Response(JSON.stringify({ error: 'Mot de passe administrateur incorrect.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: 'Invalid JSON request' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};
