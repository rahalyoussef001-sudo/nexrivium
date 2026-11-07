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
const adGroupId = '206100322212';
const campaignResource = `customers/${customer}/campaigns/${campaignId}`;
const adGroupResource = `customers/${customer}/adGroups/${adGroupId}`;
const baseUrl = 'https://nexrivium.com/en/guides/mech-arena-desktop-installation';

console.log('🚀 Déploiement des extensions (Sitelinks + Callouts) pour la campagne Mech Arena Google Ads', campaignId);

const mutateOperations = [];
let tempId = -1;

// 1. Sitelinks
const sitelinks = [
  {
    name: 'Mech_Sitelink_Specs',
    linkText: 'PC & Mac System Specs',
    desc1: 'GPU & RAM Requirements',
    desc2: 'Smooth 60FPS Performance',
    url: `${baseUrl}#before-installing`
  },
  {
    name: 'Mech_Sitelink_Install',
    linkText: 'Plarium Play Setup',
    desc1: 'Official Desktop Installer',
    desc2: 'Fast Windows & Mac Setup',
    url: `${baseUrl}#installation`
  },
  {
    name: 'Mech_Sitelink_Account',
    linkText: 'Account & Cross-Play',
    desc1: 'Sync Mobile & PC Progress',
    desc2: 'Keep Your Mech Upgrades',
    url: `${baseUrl}#first-launch`
  },
  {
    name: 'Mech_Sitelink_FAQ',
    linkText: 'Troubleshooting & FAQ',
    desc1: 'Fix Common Install Issues',
    desc2: 'Controls & Free Play FAQ',
    url: `${baseUrl}#help`
  }
];

for (const sl of sitelinks) {
  const assetTempId = `customers/${customer}/assets/${tempId--}`;
  mutateOperations.push({
    assetOperation: {
      create: {
        resourceName: assetTempId,
        name: sl.name,
        type: 'SITELINK',
        sitelinkAsset: {
          linkText: sl.linkText,
          description1: sl.desc1,
          description2: sl.desc2
        },
        finalUrls: [sl.url]
      }
    }
  });

  mutateOperations.push({
    campaignAssetOperation: {
      create: {
        campaign: campaignResource,
        asset: assetTempId,
        fieldType: 'SITELINK'
      }
    }
  });

  mutateOperations.push({
    adGroupAssetOperation: {
      create: {
        adGroup: adGroupResource,
        asset: assetTempId,
        fieldType: 'SITELINK'
      }
    }
  });
}

// 2. Callouts
const callouts = [
  { name: 'Mech_Callout_Free', text: 'Free To Play' },
  { name: 'Mech_Callout_PlayPCMac', text: 'Play on PC & Mac' },
  { name: 'Mech_Callout_Combat', text: '5v5 Mech Combat' },
  { name: 'Mech_Callout_Client', text: 'Official Plarium Client' }
];

for (const co of callouts) {
  const assetTempId = `customers/${customer}/assets/${tempId--}`;
  mutateOperations.push({
    assetOperation: {
      create: {
        resourceName: assetTempId,
        name: co.name,
        type: 'CALLOUT',
        calloutAsset: { calloutText: co.text }
      }
    }
  });

  mutateOperations.push({
    campaignAssetOperation: {
      create: {
        campaign: campaignResource,
        asset: assetTempId,
        fieldType: 'CALLOUT'
      }
    }
  });

  mutateOperations.push({
    adGroupAssetOperation: {
      create: {
        adGroup: adGroupResource,
        asset: assetTempId,
        fieldType: 'CALLOUT'
      }
    }
  });
}

console.log(`Envoi de ${mutateOperations.length} opérations de création et d'association d'assets Google Ads v25...`);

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

const mutateResult = await mutateRes.json();
if (mutateResult.error) {
  console.error('❌ Erreur lors de la mutation Google Ads:', JSON.stringify(mutateResult.error, null, 2));
  process.exit(1);
}

console.log('✅ Succès de la mutation Google Ads ! Nombre de résultats :', mutateResult.mutateOperationResponses?.length);
console.log('🎉 4 Sitelinks et 4 Callouts ont été créés et associés à la campagne et au groupe d’annonces Mech Arena !');
