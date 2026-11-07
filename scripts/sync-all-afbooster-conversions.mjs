import { readFile } from 'node:fs/promises';

async function main() {
  const config = await readFile('.dev.vars', 'utf8');
  const token = config.match(/^\s*MCP_API_KEY\s*=\s*(.*?)\s*$/m)?.[1]?.replace(/^['"]|['"]$/g, '');

  const res = await fetch('https://nexrivium.com/api/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: { name: 'get_afbooster_conversions', arguments: { limit: 500 } }
    })
  });
  const json = await res.json();
  const text = json.result?.content?.[0]?.text;
  const parsed = JSON.parse(text);
  const convs = parsed.data?.conversions || [];

  console.log(`Total conversions fetched from AFBooster: ${convs.length}`);
  
  // Count by status
  const byStatus = {};
  let totalPayout = 0;
  for (const c of convs) {
    byStatus[c.status] = (byStatus[c.status] || 0) + 1;
    if (c.status === 'approve' || c.status === 'approved') {
      totalPayout += Number(c.payout || 0);
    }
  }
  console.log('Status breakdown:', byStatus);
  console.log(`Total approved payout in AFBooster: $${totalPayout.toFixed(2)} USD`);
  
  // Check how many have sub1 starting with nx_c_
  const withNxSub1 = convs.filter(c => c.sub1 && c.sub1.startsWith('nx_c_'));
  console.log(`Conversions with Nexrivium click ID (sub1 nx_c_*): ${withNxSub1.length}`);
  for (const c of withNxSub1) {
    console.log(`  - [${c.id}] ${c.offer_name} | ${c.payout} ${c.currency} | ${c.country_code} | sub1: ${c.sub1} | conversed_at: ${c.conversed_at}`);
  }

  // Also check top 10 general conversions
  console.log('\nTop 5 overall latest conversions:');
  for (const c of convs.slice(0, 5)) {
    console.log(`  - [${c.id}] ${c.offer_name} | ${c.status} | ${c.payout} ${c.currency} | ${c.country_code} | sub1: "${c.sub1 || ''}" | conversed_at: ${c.conversed_at}`);
  }
}

main().catch(console.error);
