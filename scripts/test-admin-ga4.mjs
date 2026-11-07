import { readFile } from 'node:fs/promises';

async function main() {
  const config = await readFile('.dev.vars', 'utf8');
  const token = config.match(/^\s*MCP_API_KEY\s*=\s*(.*?)\s*$/m)?.[1]?.replace(/^['"]|['"]$/g, '');

  console.log('Testing /api/admin/analytics/clicks ...');
  const resClicks = await fetch('https://nexrivium.com/api/admin/analytics/clicks', {
    headers: { Authorization: `Bearer ${token}` }
  });
  console.log('Clicks API status:', resClicks.status);
  const dataClicks = await resClicks.json();
  console.log('Clicks stats:', JSON.stringify(dataClicks.stats, null, 2));

  console.log('\nTesting /api/admin/analytics/ga4 ...');
  const resGA4 = await fetch('https://nexrivium.com/api/admin/analytics/ga4?range=30d', {
    headers: { Authorization: `Bearer ${token}` }
  });
  console.log('GA4 API status:', resGA4.status);
  const dataGA4 = await resGA4.json();
  console.log('GA4 response:', JSON.stringify(dataGA4, null, 2));
}

main().catch(console.error);
