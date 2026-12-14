#!/usr/bin/env node
/**
 * Nexrivium MCP Stdio-to-HTTP Bridge
 *
 * Enables desktop MCP clients (Antigravity, Claude Desktop, Cursor)
 * to connect directly to the Nexrivium Cloudflare Worker MCP server.
 *
 * Usage:
 *   node nexrivium-mcp-bridge.cjs
 *
 * Env Variables:
 *   NEXRIVIUM_MCP_URL   (default: https://nexrivium.com/api/mcp)
 *   NEXRIVIUM_MCP_TOKEN (required)
 */

const readline = require('readline');

const MCP_URL = process.env.NEXRIVIUM_MCP_URL || 'https://nexrivium.com/api/mcp';
const MCP_TOKEN = process.env.NEXRIVIUM_MCP_TOKEN || '';

if (!MCP_TOKEN) {
  console.error('[Nexrivium MCP Bridge] Warning: NEXRIVIUM_MCP_TOKEN environment variable is not set. Requests will fail authentication.');
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false
});

rl.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let requestId = null;
  try {
    const payload = JSON.parse(trimmed);
    requestId = payload && Object.prototype.hasOwnProperty.call(payload, 'id') ? payload.id : null;

    const res = await fetch(MCP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MCP_TOKEN}`
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30000)
    });

    if (res.status === 204) {
      // Notification, no output
      return;
    }

    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`HTTP ${res.status}: non-JSON response (${text.slice(0, 120)})`);
    }
    if (!res.ok && !data?.error) {
      throw new Error(`HTTP ${res.status}: ${data?.message || text.slice(0, 120)}`);
    }
    process.stdout.write(JSON.stringify(data) + '\n');
  } catch (err) {
    const errResponse = {
      jsonrpc: '2.0',
      error: {
        code: -32603,
        message: `Bridge error: ${err.message}`
      },
      id: requestId
    };
    process.stdout.write(JSON.stringify(errResponse) + '\n');
  }
});

process.on('SIGINT', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));
