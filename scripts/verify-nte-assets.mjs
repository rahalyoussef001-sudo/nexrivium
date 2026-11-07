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

const agQuery = `
  SELECT
    campaign.id,
    ad_group_asset.ad_group,
    ad_group_asset.field_type,
    ad_group_asset.status,
    asset.name,
    asset.type
  FROM ad_group_asset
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
const agData = await agRes.json();
console.log('✅ AdGroup Assets trouvés :', agData.results?.length);
for (const item of agData.results || []) {
  console.log(`- [${item.adGroupAsset.status}] ${item.adGroupAsset.fieldType}: ${item.asset.name} (AdGroup: ${item.adGroupAsset.adGroup.split('/').pop()})`);
}
