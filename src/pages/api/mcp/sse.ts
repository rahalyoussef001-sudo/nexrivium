import type { APIRoute } from 'astro';
export const prerender = false;
// Legacy SSE had no session routing. Direct JSON-RPC and the stdio bridge remain supported.
export const ALL: APIRoute = () => Response.json({
  error: 'Legacy SSE transport retired. Use POST /api/mcp or the stdio bridge.',
  endpoint: '/api/mcp',
}, { status: 410, headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' } });
