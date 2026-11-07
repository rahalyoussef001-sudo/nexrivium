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
const campaignId = '24330657770';

console.log('--- Inspecting NTE Campaign:', campaignId, '---');

// 1. Campaign summary & metrics
const campQuery = `
  SELECT
    campaign.id,
    campaign.name,
    campaign.status,
    campaign.serving_status,
    campaign.bidding_strategy_type,
    metrics.impressions,
    metrics.clicks,
    metrics.cost_micros,
    metrics.conversions
  FROM campaign
  WHERE campaign.id = ${campaignId}
`;

const res1 = await fetch(`https://googleads.googleapis.com/v25/customers/${customer}/googleAds:search`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${tokenData.access_token}`,
    'developer-token': creds.developer_token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ query: campQuery })
});
console.log('Campaign metrics:', JSON.stringify(await res1.json(), null, 2));

// 2. Ad groups & Ads
const adQuery = `
  SELECT
    ad_group.id,
    ad_group.name,
    ad_group_ad.ad.id,
    ad_group_ad.status,
    ad_group_ad.policy_summary.approval_status,
    ad_group_ad.policy_summary.review_status,
    ad_group_ad.ad.final_urls
  FROM ad_group_ad
  WHERE campaign.id = ${campaignId}
`;

const res2 = await fetch(`https://googleads.googleapis.com/v25/customers/${customer}/googleAds:search`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${tokenData.access_token}`,
    'developer-token': creds.developer_token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ query: adQuery })
});
console.log('Ads:', JSON.stringify(await res2.json(), null, 2));

// 3. Campaign assets
const assetQuery = `
  SELECT
    campaign.id,
    campaign_asset.asset,
    campaign_asset.field_type,
    campaign_asset.status
  FROM campaign_asset
  WHERE campaign.id = ${campaignId}
`;

const res3 = await fetch(`https://googleads.googleapis.com/v25/customers/${customer}/googleAds:search`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${tokenData.access_token}`,
    'developer-token': creds.developer_token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ query: assetQuery })
});
console.log('Assets:', JSON.stringify(await res3.json(), null, 2));

// 4. Criteria & targeting
const critQuery = `
  SELECT
    campaign_criterion.criterion_id,
    campaign_criterion.type,
    campaign_criterion.location.geo_target_constant,
    campaign_criterion.language.language_constant,
    campaign_criterion.device.type
  FROM campaign_criterion
  WHERE campaign.id = ${campaignId} AND campaign_criterion.negative = false
`;

const res4 = await fetch(`https://googleads.googleapis.com/v25/customers/${customer}/googleAds:search`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${tokenData.access_token}`,
    'developer-token': creds.developer_token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ query: critQuery })
});
console.log('Targeting criteria:', JSON.stringify(await res4.json(), null, 2));
