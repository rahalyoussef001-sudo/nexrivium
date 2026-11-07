import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const outDir = 'audits/nexrivium/paid-audit/2026-10-18/launch-pack-tw-hk-mo';
const ps = 'Add-Type -AssemblyName System.Security; $enc=[Convert]::FromBase64String([Console]::In.ReadToEnd()); $plain=[Security.Cryptography.ProtectedData]::Unprotect($enc,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Out.Write([Text.Encoding]::UTF8.GetString($plain))';
const dpapiContent = readFileSync('scratch/google-ads-tokens.dpapi', 'utf8');
const creds = JSON.parse(execSync('powershell -NoProfile -Command "' + ps + '"', { input: dpapiContent, encoding: 'utf8' }));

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

async function search(query) {
  const res = await fetch(`${base}customers/${customer}/googleAds:search`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query })
  });
  return await res.json();
}

const campaignId = '24368348078';

console.log('--- Verifying Ad Groups ---');
const groups = await search(`SELECT ad_group.id, ad_group.name, ad_group.status FROM ad_group WHERE campaign.id = ${campaignId}`);
console.log(JSON.stringify(groups.results, null, 2));

console.log('--- Verifying Targeting Criteria ---');
const criteria = await search(`SELECT campaign_criterion.type, campaign_criterion.negative, campaign_criterion.bid_modifier, campaign_criterion.location.geo_target_constant, campaign_criterion.language.language_constant, campaign_criterion.device.type FROM campaign_criterion WHERE campaign.id = ${campaignId} AND campaign_criterion.type IN ('LOCATION', 'LANGUAGE', 'DEVICE')`);
console.log(JSON.stringify(criteria.results, null, 2));

console.log('--- Verifying Ads ---');
const ads = await search(`SELECT ad_group_ad.ad.id, ad_group_ad.status, ad_group_ad.ad.final_urls, ad_group_ad.policy_summary.approval_status, ad_group_ad.policy_summary.review_status FROM ad_group_ad WHERE campaign.id = ${campaignId}`);
console.log(JSON.stringify(ads.results, null, 2));

const fullVerification = {
  verifiedAt: new Date().toISOString(),
  campaignId,
  groups: groups.results,
  targeting: criteria.results,
  ads: ads.results
};
writeFileSync(`${outDir}/live-full-verification.json`, JSON.stringify(fullVerification, null, 2) + '\n', 'utf8');
