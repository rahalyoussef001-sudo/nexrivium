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
const campaignId = '24331741404';

console.log('--- Inspecting Mech Arena Campaign', campaignId, '---');

const query = `
  SELECT
    campaign.id,
    campaign.name,
    campaign.status,
    campaign.serving_status,
    campaign_budget.amount_micros,
    bidding_strategy.type,
    metrics.impressions,
    metrics.clicks,
    metrics.conversions
  FROM campaign
  WHERE campaign.id = ${campaignId}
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
console.log('Campaign info:', JSON.stringify(await res.json(), null, 2));

const agQuery = `
  SELECT
    ad_group.id,
    ad_group.name,
    ad_group.status,
    metrics.impressions,
    metrics.clicks
  FROM ad_group
  WHERE campaign.id = ${campaignId}
`;

const agRes = await fetch(`https://googleads.googleapis.com/v25/customers/${customer}/googleAds:search`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${tokenData.access_token}`,
    'developer-token': creds.developer_token,
    'login-customer-id': creds.login_customer_id || customer,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ query: agQuery })
});
console.log('Ad Groups:', JSON.stringify(await agRes.json(), null, 2));

const assetQuery = `
  SELECT
    campaign.id,
    campaign_asset.asset,
    campaign_asset.field_type,
    campaign_asset.status,
    asset.name,
    asset.type
  FROM campaign_asset
  WHERE campaign.id = ${campaignId}
`;

const assetRes = await fetch(`https://googleads.googleapis.com/v25/customers/${customer}/googleAds:search`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${tokenData.access_token}`,
    'developer-token': creds.developer_token,
    'login-customer-id': creds.login_customer_id || customer,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ query: assetQuery })
});
console.log('Assets:', JSON.stringify(await assetRes.json(), null, 2));
