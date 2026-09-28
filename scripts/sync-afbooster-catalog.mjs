import { readFile, writeFile } from 'node:fs/promises';

const config = await readFile('.dev.vars', 'utf8');
const match = config.match(/^\s*MCP_API_KEY\s*=\s*(.*?)\s*$/m);
const token = match?.[1]?.replace(/^['"]|['"]$/g, '');
if (!token) throw new Error('No local MCP credential available');

async function callTool(name, args = {}) {
  const response = await fetch('https://nexrivium.com/api/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method: 'tools/call', params: { name, arguments: args } }),
  });
  if (!response.ok) throw new Error(`Nexrivium MCP returned HTTP ${response.status}`);
  const result = await response.json();
  if (result.error) throw new Error(result.error.message || 'MCP tool failed');
  const text = result.result?.content?.find((item) => item.type === 'text')?.text;
  return text ? JSON.parse(text) : {};
}

await callTool('sync_afbooster_offers');
const catalog = await callTool('get_afbooster_offers');
const offers = (catalog.offers || []).map((offer) => ({
  id: offer.id,
  name: offer.name,
  status: offer.status,
  geos: offer.geos || [],
  payouts: offer.payouts || [],
  payout: offer.payout,
  currency: offer.currency,
  conversionFlow: offer.conversionFlow,
  allowedTraffic: offer.allowedTraffic || [],
  restrictedTraffic: offer.restrictedTraffic || [],
  previewUrl: offer.previewUrl || '',
}));

const report = { syncedAt: catalog.last_synced, total: offers.length, offers };
await writeFile('afbooster-live-catalog.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify({ syncedAt: report.syncedAt, total: report.total }, null, 2));
