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
const campaignResource = `customers/${customer}/campaigns/${campaignId}`;

console.log('🚀 Activation de la campagne Mech Arena', campaignId, 'et suppression de la date de fin...');

// Tentative 1: Supprimer la date de fin (ou la repousser à 2037) et passer en ENABLED
const mutateOperations = [
  {
    campaignOperation: {
      update: {
        resourceName: campaignResource,
        status: 'ENABLED',
        endDateTime: '2037-12-30 23:59:59'
      },
      updateMask: 'status,end_date_time'
    }
  }
];

const mutateRes = await fetch(`https://googleads.googleapis.com/v25/customers/${customer}/googleAds:mutate`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${tokenData.access_token}`,
    'developer-token': creds.developer_token,
    'login-customer-id': creds.login_customer_id || customer,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ mutateOperations })
});

const result = await mutateRes.json();
console.log('Résultat de la mutation :', JSON.stringify(result, null, 2));
