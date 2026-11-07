import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const ps = 'Add-Type -AssemblyName System.Security; $enc=[Convert]::FromBase64String([Console]::In.ReadToEnd()); $plain=[Security.Cryptography.ProtectedData]::Unprotect($enc,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Out.Write([Text.Encoding]::UTF8.GetString($plain))';
const dpapiContent = readFileSync('scratch/google-ads-tokens.dpapi', 'utf8');
const decrypted = execSync('powershell -NoProfile -Command "' + ps + '"', { input: dpapiContent, encoding: 'utf8' });
const creds = JSON.parse(decrypted);

const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    client_id: creds.client_id,
    client_secret: creds.client_secret,
    refresh_token: creds.refresh_token,
    grant_type: 'refresh_token'
  })
});
const tokenData = await tokenRes.json();
const customer = '8036363782';

const query = `
  SELECT
    campaign.id,
    campaign.name,
    campaign.status,
    metrics.impressions,
    metrics.clicks,
    metrics.ctr,
    metrics.average_cpc,
    metrics.cost_micros,
    metrics.conversions
  FROM campaign
  WHERE segments.date DURING TODAY
`;

const res = await fetch(`https://googleads.googleapis.com/v25/customers/${customer}/googleAds:search`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${tokenData.access_token}`,
    'developer-token': creds.developer_token,
    'login-customer-id': creds.login_customer_id || customer,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ query })
});

const data = await res.json();

let totalImpressions = 0;
let totalClicks = 0;
let totalCostMicros = 0;
let totalConversions = 0;

console.log('=== STATISTIQUES GOOGLE ADS AUJOURD\'HUI (18 OCTOBRE 2026) ===\n');

for (const row of data.results || []) {
  const imp = parseInt(row.metrics.impressions || '0');
  const clk = parseInt(row.metrics.clicks || '0');
  const cost = parseInt(row.metrics.costMicros || '0');
  const conv = parseFloat(row.metrics.conversions || '0');
  const ctr = (parseFloat(row.metrics.ctr || '0') * 100).toFixed(2);
  const avgCpc = ((parseInt(row.metrics.averageCpc || '0')) / 1000000).toFixed(2);
  const costUsd = (cost / 1000000).toFixed(2);

  totalImpressions += imp;
  totalClicks += clk;
  totalCostMicros += cost;
  totalConversions += conv;

  console.log(`📌 Campagne : ${row.campaign.name} (${row.campaign.id})`);
  console.log(`   - Statut       : ${row.campaign.status}`);
  console.log(`   - Impressions  : ${imp}`);
  console.log(`   - Clics        : ${clk}`);
  console.log(`   - CTR          : ${ctr}%`);
  console.log(`   - CPC Moyen    : ${avgCpc} $`);
  console.log(`   - Coût Total   : ${costUsd} $`);
  console.log(`   - Conversions  : ${conv}`);
  console.log('');
}

const totalCostUsd = (totalCostMicros / 1000000).toFixed(2);
const totalCtr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : '0.00';
const totalAvgCpc = totalClicks > 0 ? (totalCostMicros / totalClicks / 1000000).toFixed(2) : '0.00';
const convRate = totalClicks > 0 ? ((totalConversions / totalClicks) * 100).toFixed(2) : '0.00';

console.log('--------------------------------------------------');
console.log('📊 TOTAL COMPTE AUJOURD\'HUI :');
console.log(`   - Impressions       : ${totalImpressions}`);
console.log(`   - Clics             : ${totalClicks}`);
console.log(`   - CTR Global        : ${totalCtr}%`);
console.log(`   - Dépense Totale    : ${totalCostUsd} $`);
console.log(`   - CPC Moyen         : ${totalAvgCpc} $`);
console.log(`   - Total Conversions : ${totalConversions}`);
console.log(`   - Taux Conversion   : ${convRate}%`);
console.log('--------------------------------------------------');
