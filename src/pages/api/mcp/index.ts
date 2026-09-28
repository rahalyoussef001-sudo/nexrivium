import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { handleJsonRpc, verifyMcpAuth, MCP_TOOLS } from '../../../lib/mcp-handler';

export const prerender = false;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-MCP-Key, X-API-Key',
};

export const OPTIONS: APIRoute = async () => {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS
  });
};

export const GET: APIRoute = async ({ request }) => {
  const auth = await verifyMcpAuth(request, env as any);

  return new Response(
    JSON.stringify({
      name: 'Nexrivium MCP Server',
      version: '1.2.0',
      protocol: 'MCP 2024-11-05',
      authenticated: auth.authenticated,
      client: auth.name || 'Anonymous',
      permissions: auth.permissions,
      status: 'ready',
      endpoints: {
        jsonRpc: '/api/mcp',
        sse: '/api/mcp/sse',
        messages: '/api/mcp/messages'
      },
      available_tools_count: MCP_TOOLS.length,
      tools: MCP_TOOLS.map(t => ({ name: t.name, description: t.description }))
    }, null, 2),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        ...CORS_HEADERS
      }
    }
  );
};

export const POST: APIRoute = async ({ request }) => {
  const auth = await verifyMcpAuth(request, env as any);
  if (!auth.authenticated) {
    return new Response(
      JSON.stringify({
        jsonrpc: '2.0',
        error: {
          code: -32001,
          message: 'Unauthorized: Valid Bearer Token or X-MCP-Key required.'
        },
        id: null
      }),
      {
        status: 401,
        headers: {
          'Content-Type': 'application/json',
          ...CORS_HEADERS
        }
      }
    );
  }

  try {
    const body = await request.json<Record<string, any>>();
    const result = await handleJsonRpc(body, env as any, { permissions: auth.permissions });

    // If notification (e.g. notifications/initialized), returns empty 204
    if (result === null) {
      return new Response(null, {
        status: 204,
        headers: CORS_HEADERS
      });
    }

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        ...CORS_HEADERS
      }
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        jsonrpc: '2.0',
        error: { code: -32700, message: 'Parse error: invalid JSON payload' },
        id: null
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          ...CORS_HEADERS
        }
      }
    );
  }
};
