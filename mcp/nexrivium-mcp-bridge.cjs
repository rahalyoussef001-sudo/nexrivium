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

  try {
    const payload = JSON.parse(trimmed);

    const res = await fetch(MCP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MCP_TOKEN}`
      },
      body: JSON.stringify(payload)
    });

    if (res.status === 204) {
      // Notification, no output
      return;
    }

    const data = await res.json();
    process.stdout.write(JSON.stringify(data) + '\n');
  } catch (err) {
    const errResponse = {
      jsonrpc: '2.0',
      error: {
        code: -32603,
        message: `Bridge error: ${err.message}`
      },
      id: null
    };
    process.stdout.write(JSON.stringify(errResponse) + '\n');
  }
});

process.on('SIGINT', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));
