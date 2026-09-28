import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { verifyMcpAuth } from '../../../lib/mcp-handler';

export const prerender = false;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-MCP-Key',
};

export const OPTIONS: APIRoute = async () => {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
};

export const GET: APIRoute = async ({ request }) => {
  const auth = await verifyMcpAuth(request, env as any);
  if (!auth.authenticated) {
    return new Response('Unauthorized: Valid Bearer Token required', {
      status: 401,
      headers: { 'Content-Type': 'text/plain', ...CORS_HEADERS }
    });
  }

  const sessionId = crypto.randomUUID();
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();

  // Send initial endpoint announcement required by MCP SSE standard
  const endpointMsg = `event: endpoint\ndata: /api/mcp/messages?sessionId=${sessionId}\n\n`;
  writer.write(encoder.encode(endpointMsg));

  // Send an initial ping
  writer.write(encoder.encode(`: ping ${Date.now()}\n\n`));

  return new Response(readable, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
      ...CORS_HEADERS
    }
  });
};
