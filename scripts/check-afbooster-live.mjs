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
      params: { name: 'get_afbooster_conversions', arguments: { limit: 15 } }
    })
  });
  const json = await res.json();
  const text = json.result?.content?.[0]?.text;
  const parsed = JSON.parse(text);
  const convs = parsed.data?.conversions || [];

  console.log(`\n=== DERNIÈRES CONVERSIONS AFBOOSTER (${convs.length} affichées) ===\n`);
  for (const c of convs) {
    console.log(`ID: ${c.id} | Offre: [${c.offer_id}] ${c.offer_name}`);
    console.log(`  Statut: ${c.status} | Gain: ${c.payout} ${c.currency} | Pays: ${c.country_code}`);
    console.log(`  Clic le: ${c.clicked_at} | Converti le: ${c.conversed_at}`);
    console.log(`  Click ID: ${c.click_id} | Sub1: "${c.sub1 || ''}"`);
    console.log('------------------------------------------------------------');
  }
}

main().catch(console.error);
