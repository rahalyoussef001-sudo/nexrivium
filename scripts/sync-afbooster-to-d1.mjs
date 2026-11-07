import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execSync } from 'node:child_process';

async function main() {
  const config = await readFile('.dev.vars', 'utf8');
  const token = config.match(/^\s*MCP_API_KEY\s*=\s*(.*?)\s*$/m)?.[1]?.replace(/^['"]|['"]$/g, '');

  console.log('Fetching all conversions from AFBooster MCP...');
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
  console.log(`Fetched ${convs.length} conversions from AFBooster.`);

  // Get existing transaction_ids from D1
  const existingJson = execSync(
    'npx wrangler d1 execute nexrivium-db --remote --command "SELECT transaction_id FROM conversions WHERE transaction_id IS NOT NULL;" --json',
    { encoding: 'utf8' }
  );
  const existingRows = JSON.parse(existingJson)[0]?.results || [];
  const existingTxIds = new Set(existingRows.map(r => String(r.transaction_id)));
  console.log(`Existing transaction IDs in D1: ${existingTxIds.size}`);

  const sqlLines = [];
  for (const c of convs) {
    const txId = String(c.id);
    if (existingTxIds.has(txId)) continue;

    const clickId = (c.sub1 && c.sub1.trim()) || `afb_c_${c.click_id || c.id}`;
    const offerId = String(c.offer_id || '');
    const payout = Number(c.payout || 0).toFixed(2);
    const currency = c.currency || 'USD';
    const status = c.status === 'approve' ? 'approved' : (c.status || 'approved');
    const country = c.country_code || 'US';
    const createdAt = c.conversed_at ? new Date(c.conversed_at.replace(' ', 'T') + 'Z').toISOString() : new Date().toISOString();
    const rawPayload = JSON.stringify({ afbooster_id: c.id, offer_name: c.offer_name, clicked_at: c.clicked_at }).replace(/'/g, "''");

    sqlLines.push(
      `INSERT INTO conversions (click_id, offer_id, transaction_id, payout, currency, status, country, raw_payload, created_at) VALUES ('${clickId}', '${offerId}', '${txId}', '${payout}', '${currency}', '${status}', '${country}', '${rawPayload}', '${createdAt}');`
    );
  }

  console.log(`New conversions to insert: ${sqlLines.length}`);

  if (sqlLines.length > 0) {
    await mkdir('tmp', { recursive: true });
    const sqlPath = 'tmp/sync_conversions.sql';
    await writeFile(sqlPath, sqlLines.join('\n'), 'utf8');

    console.log('Executing SQL file on remote D1...');
    execSync(`npx wrangler d1 execute nexrivium-db --remote --file ${sqlPath}`, { stdio: 'inherit' });
  }

  console.log('✅ Synchronization completed successfully!');
}

main().catch(console.error);
