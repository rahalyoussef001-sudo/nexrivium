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

// 1. Stats globales et par campagne pour aujourd'hui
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
    metrics.conversions,
    metrics.conversions_value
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
console.log('Today Stats:', JSON.stringify(data, null, 2));

// 2. Mots-clés ayant enregistré des impressions ou clics aujourd'hui
const kwQuery = `
  SELECT
    campaign.name,
    ad_group.name,
    ad_group_criterion.keyword.text,
    metrics.impressions,
    metrics.clicks,
    metrics.cost_micros,
    metrics.conversions
  FROM keyword_view
  WHERE segments.date DURING TODAY
    AND metrics.impressions > 0
`;

const kwRes = await fetch(`https://googleads.googleapis.com/v25/customers/${customer}/googleAds:search`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${tokenData.access_token}`,
    'developer-token': creds.developer_token,
    'login-customer-id': creds.login_customer_id || customer,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ query: kwQuery })
});

const kwData = await kwRes.json();
console.log('Today Active Keywords:', JSON.stringify(kwData, null, 2));
