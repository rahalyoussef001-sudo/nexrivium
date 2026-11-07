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
const campaignId = '24368348078';
const campaignResource = `customers/${customer}/campaigns/${campaignId}`;
const finalUrl = 'https://nexrivium.com/zh-tw/guides/endfield-pc-installation';

console.log('🚀 Préparation des optimisations pour la campagne Google Ads', campaignId);

const mutateOperations = [];
let tempId = -1;

// 1. Sitelinks (Liens annexes)
const sitelinks = [
  {
    name: 'Endfield_Sitelink_Specs',
    linkText: 'PC 系統配備規格',
    desc1: '確認 Windows 硬體規格',
    desc2: '支援順暢高畫質運行',
    url: `${finalUrl}#specs`
  },
  {
    name: 'Endfield_Sitelink_Install',
    linkText: '事前安裝教學',
    desc1: '電腦版客戶端快速下載',
    desc2: '掌握完整鍵盤滑鼠設定',
    url: `${finalUrl}#install`
  },
  {
    name: 'Endfield_Sitelink_Rewards',
    linkText: '開服福利情報',
    desc1: '查看新玩家 140 抽活動',
    desc2: '了解初期角色拓荒指南',
    url: `${finalUrl}#rewards`
  },
  {
    name: 'Endfield_Sitelink_Gameplay',
    linkText: '3D 即時策略戰鬥',
    desc1: '探索塔衛二未知荒野世界',
    desc2: '自動化工業基建與戰略',
    url: `${finalUrl}#gameplay`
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
}

// 2. Callouts (Accroches publicitaires)
const callouts = [
  { name: 'Endfield_Callout_Free', text: '100% 免費遊玩' },
  { name: 'Endfield_Callout_Official', text: '官方 PC 客戶端' },
  { name: 'Endfield_Callout_Windows', text: '支援 Win10/11' },
  { name: 'Endfield_Callout_Rewards', text: '新手專屬開服福利' }
];

for (const co of callouts) {
  const assetTempId = `customers/${customer}/assets/${tempId--}`;
  mutateOperations.push({
    assetOperation: {
      create: {
        resourceName: assetTempId,
        name: co.name,
        type: 'CALLOUT',
        calloutAsset: {
          calloutText: co.text
        }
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
}

console.log(`Envoi de ${mutateOperations.length} opérations de mutation à Google Ads API v25...`);

const mutateRes = await fetch(`https://googleads.googleapis.com/v25/customers/${customer}/googleAds:mutate`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${tokenData.access_token}`,
    'developer-token': creds.developer_token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ mutateOperations })
});

const result = await mutateRes.json();

if (result.error) {
  console.error('❌ Erreur de mutation Google Ads :', JSON.stringify(result.error, null, 2));
  process.exit(1);
}

console.log('✅ Optimisations déployées avec succès sur la campagne Google Ads !');
console.log(`Total des ressources créées : ${result.mutateOperationResponses ? result.mutateOperationResponses.length : 0}`);
