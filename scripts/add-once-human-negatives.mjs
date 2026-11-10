import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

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
const campaignId = '24458222842';
const base = 'https://googleads.googleapis.com/v25/';
const headers = {
  'Authorization': `Bearer ${tokenData.access_token}`,
  'developer-token': creds.developer_token,
  'Content-Type': 'application/json'
};

const negativeKeywords = [
  // Mobile & Console (ineligible platforms)
  '手機',
  '手遊',
  '安卓',
  '蘋果',
  'mobile',
  'apk',
  'ios',
  'android',
  'iphone',
  'ipad',
  'ps5',
  'ps4',
  'playstation',
  'xbox',
  'switch',
  'nintendo',
  'console',

  // Piracy, Cheats & Hacks
  '外掛',
  '破解',
  '私服',
  'crack',
  'cracked',
  'torrent',
  'hack',
  'cheat',
  'mod menu',
  'trainer',

  // Non-converting media & support
  'wallpaper',
  'ost',
  'soundtrack',
  'wiki',
  'reddit',
  'crash',
  'error code',
  'refund'
];

const mutateOperations = negativeKeywords.map(keyword => ({
  campaignCriterionOperation: {
    create: {
      campaign: `customers/${customer}/campaigns/${campaignId}`,
      negative: true,
      keyword: {
        text: keyword,
        matchType: 'PHRASE'
      }
    }
  }
}));

console.log(`Adding ${mutateOperations.length} negative keywords to campaign ${campaignId}...`);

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
  console.error('MUTATION FAILED:', JSON.stringify(mutateJson, null, 2));
  process.exit(1);
}

console.log('SUCCESSFULLY ADDED ALL NEGATIVE KEYWORDS!');

// Verification query
const verifyRes = await fetch(`${base}customers/${customer}/googleAds:search`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    query: `
      SELECT
        campaign_criterion.criterion_id,
        campaign_criterion.keyword.text,
        campaign_criterion.keyword.match_type,
        campaign_criterion.negative
      FROM campaign_criterion
      WHERE campaign.id = ${campaignId} AND campaign_criterion.negative = TRUE
    `
  })
});
const verifyJson = await verifyRes.json();
console.log(`Verified ${verifyJson.results?.length || 0} negative keywords live on campaign ${campaignId}:`);
const list = verifyJson.results?.map(r => r.campaignCriterion?.keyword?.text) || [];
console.log(list.join(', '));

