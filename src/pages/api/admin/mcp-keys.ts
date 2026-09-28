import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { encodeStoredApiKey, maskStoredApiKey, verifyAdminRequest } from '../../../lib/server/security';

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
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-MCP-Key, X-Admin-Token',
    'Vary': 'Origin'
  };
}

export const OPTIONS: APIRoute = async ({ request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(request) });
};

// GET /api/admin/mcp-keys - List all keys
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

  const result = await db
    .prepare('SELECT id, name, key, permissions, created_at, last_used_at, status FROM mcp_api_keys ORDER BY id DESC')
    .all();

  const keys = (result.results || []).map((k: any) => {
    const fullKey = k.key || '';
    const masked = maskStoredApiKey(fullKey);
    return {
      id: k.id,
      name: k.name,
      masked_key: masked,
      permissions: k.permissions,
      created_at: k.created_at,
      last_used_at: k.last_used_at,
      status: k.status
    };
  });

  return new Response(JSON.stringify({ success: true, keys }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...corsHeaders }
  });
};

// POST /api/admin/mcp-keys - Generate a new key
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
    const name = (body.name || 'Assistant IA').trim();
    const permissions = body.permissions === 'read_only' ? 'read_only' : 'all';

    const randomBytes = new Uint8Array(16);
    crypto.getRandomValues(randomBytes);
    const hex = Array.from(randomBytes).map(b => b.toString(16).padStart(2, '0')).join('');
    const newKey = `nx_mcp_${hex}`;
    const storedKey = await encodeStoredApiKey(newKey);
    const createdAt = new Date().toISOString();

    const insert = await db
      .prepare('INSERT INTO mcp_api_keys (name, key, permissions, created_at, status) VALUES (?, ?, ?, ?, ?)')
      .bind(name, storedKey, permissions, createdAt, 'active')
      .run();

    return new Response(
      JSON.stringify({
        success: true,
        message: 'MCP API key generated successfully',
        key: {
          id: insert.meta.last_row_id,
          name,
          raw_key: newKey,
          permissions,
          created_at: createdAt,
          status: 'active'
        }
      }),
      {
        status: 201,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Failed to create key' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};

// PATCH /api/admin/mcp-keys - Toggle status (active/revoked) or rename
export const PATCH: APIRoute = async ({ request }) => {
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
    const id = Number(body.id);
    if (!id) throw new Error('Valid Key ID is required');

    if (body.status) {
      const validStatus = body.status === 'active' ? 'active' : 'revoked';
      await db.prepare('UPDATE mcp_api_keys SET status = ? WHERE id = ?').bind(validStatus, id).run();
    }
    if (body.name) {
      await db.prepare('UPDATE mcp_api_keys SET name = ? WHERE id = ?').bind(body.name.trim(), id).run();
    }
    if (body.permissions) {
      const perm = body.permissions === 'read_only' ? 'read_only' : 'all';
      await db.prepare('UPDATE mcp_api_keys SET permissions = ? WHERE id = ?').bind(perm, id).run();
    }

    return new Response(JSON.stringify({ success: true, message: 'Clé mise à jour' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Failed to update key' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};

// DELETE /api/admin/mcp-keys - Delete a key
export const DELETE: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);

  if (!await verifyAdminRequest(request, env as any)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const db = (env as any).DB as D1Database;
  try {
    const url = new URL(request.url);
    const idParam = url.searchParams.get('id');
    let id = idParam ? Number(idParam) : null;

    if (!id) {
      const body = await request.json().catch(() => ({}));
      id = Number((body as any).id);
    }

    if (!id) throw new Error('Key ID is required');

    await db.prepare('DELETE FROM mcp_api_keys WHERE id = ?').bind(id).run();

    return new Response(JSON.stringify({ success: true, message: 'Key permanently deleted' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Failed to delete key' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};
