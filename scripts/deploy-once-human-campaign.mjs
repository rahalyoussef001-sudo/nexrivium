import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const outDir = 'audits/nexrivium/paid-audit/2026-11-10/launch-pack-once-human';
mkdirSync(outDir, { recursive: true });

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
const base = 'https://googleads.googleapis.com/v25/';
const headers = {
  'Authorization': `Bearer ${tokenData.access_token}`,
  'developer-token': creds.developer_token,
  'Content-Type': 'application/json'
};

const pack = JSON.parse(readFileSync(`${outDir}/validated-launch-pack.json`, 'utf8'));
const mutateOperations = pack.mutateOperations;

// Enable campaign for live serving
const campaignOp = mutateOperations.find(op => op.campaignOperation?.create);
if (campaignOp) {
  campaignOp.campaignOperation.create.status = 'ENABLED';
}

console.log(`Executing live deployment of ${mutateOperations.length} operations to Google Ads customer ${customer}...`);

const mutateRes = await fetch(`${base}customers/${customer}/googleAds:mutate`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    mutateOperations,
    partialFailure: false,
    validateOnly: false
  })
});

const mutateJson = await mutateRes.json();
if (!mutateRes.ok) {
  console.error('LIVE MUTATION FAILED:', JSON.stringify(mutateJson, null, 2));
  process.exit(1);
}

console.log('LIVE MUTATION SUCCESSFUL!');
writeFileSync(`${outDir}/live-deployment-receipt.json`, JSON.stringify(mutateJson, null, 2), 'utf8');

const campaignResult = mutateJson.mutateOperationResponses?.find(r => r.campaignResult)?.campaignResult;
console.log('Created Campaign Resource Name:', campaignResult?.resourceName);

// Verification query
const verifyRes = await fetch(`${base}customers/${customer}/googleAds:search`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    query: `SELECT campaign.id, campaign.name, campaign.status, campaign.primary_status, campaign_budget.amount_micros, campaign.target_spend.cpc_bid_ceiling_micros FROM campaign WHERE campaign.name = 'NXRV_Search_MultiGeo_OnceHuman_PC'`
  })
});
const verifyJson = await verifyRes.json();
console.log('Live Campaign Verification:');
console.log(JSON.stringify(verifyJson.results, null, 2));
writeFileSync(`${outDir}/live-verification.json`, JSON.stringify(verifyJson, null, 2), 'utf8');

