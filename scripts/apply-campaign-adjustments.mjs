import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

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

console.log('🚀 Application des ajustements Google Ads pour recentrer le budget sur le téléchargement...');

const mutateOperations = [
  // 1. Mettre en pause le groupe générique marque Endfield_Brand_Core_ZH sur TW_HK_MO
  // (qui a consommé 76% du budget aujourd'hui sans convertir)
  {
    adGroupOperation: {
      update: {
        resourceName: 'customers/8036363782/adGroups/200508792159',
        status: 'PAUSED'
      },
      updateMask: 'status'
    }
  },
  // 2. Mettre en pause les mots-clés de pures spécifications (specs) sur JP Endfield
  {
    adGroupCriterionOperation: {
      update: {
        resourceName: 'customers/8036363782/adGroupCriteria/201904025178~2464107289629', // エンドフィールド 必要スペック
        status: 'PAUSED'
      },
      updateMask: 'status'
    }
  },
  {
    adGroupCriterionOperation: {
      update: {
        resourceName: 'customers/8036363782/adGroupCriteria/201904025178~2504699082165', // エンドフィールド スペック
        status: 'PAUSED'
      },
      updateMask: 'status'
    }
  },
  {
    adGroupCriterionOperation: {
      update: {
        resourceName: 'customers/8036363782/adGroupCriteria/201904025178~2464518389646', // arknights endfield pc requirements
        status: 'PAUSED'
      },
      updateMask: 'status'
    }
  }
];

console.log(`Envoi de ${mutateOperations.length} opérations de mutation à Google Ads API...`);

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

if (result.error) {
  console.error('❌ Erreur mutation Google Ads :', JSON.stringify(result.error, null, 2));
  process.exit(1);
}

console.log('✅ Mutations appliquées avec succès !');
console.log('Résultat :', JSON.stringify(result.mutateOperationResponses, null, 2));
