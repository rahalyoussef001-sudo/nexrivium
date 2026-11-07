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
const campaignId = '24336506101';
const campaignResource = `customers/${customer}/campaigns/${campaignId}`;
const finalUrl = 'https://nexrivium.com/ja/guides/endfield-pc-installation';

console.log('🚀 Préparation des optimisations pour la campagne Japon Google Ads', campaignId);

const mutateOperations = [];
let tempId = -1;

// 1. Sitelinks (Liens annexes Japonais)
const sitelinks = [
  {
    name: 'Endfield_JP_Sitelink_Specs',
    linkText: 'PC動作環境・推奨スペック',
    desc1: 'グラフィックボードと空き容量',
    desc2: '快適な60FPS動作を確認',
    url: `${finalUrl}#requirements`
  },
  {
    name: 'Endfield_JP_Sitelink_Install',
    linkText: '公式PC版の導入手順',
    desc1: '公式クライアントの導入方法',
    desc2: 'キーボード操作の初期設定',
    url: `${finalUrl}#download`
  },
  {
    name: 'Endfield_JP_Sitelink_Rewards',
    linkText: '事前登録・特典情報',
    desc1: '新米管理者の事前登録報酬',
    desc2: '序盤攻略とおすすめ情報',
    url: `${finalUrl}#first-launch`
  },
  {
    name: 'Endfield_JP_Sitelink_Gameplay',
    linkText: '3Dリアルタイム戦略',
    desc1: 'タロIIの広大な世界を開拓',
    desc2: '工場自動化と戦術バトル',
    url: `${finalUrl}#faq`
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

// 2. Callouts (Accroches publicitaires Japonaises)
const callouts = [
  { name: 'Endfield_JP_Callout_Free', text: '基本プレイ無料' },
  { name: 'Endfield_JP_Callout_Official', text: '公式PCクライアント' },
  { name: 'Endfield_JP_Callout_Windows', text: 'Windows 10/11対応' },
  { name: 'Endfield_JP_Callout_Controls', text: 'キーボード・マウス対応' }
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

console.log('✅ Optimisations déployées avec succès sur la campagne Japon !');
console.log(`Total des ressources créées : ${result.mutateOperationResponses ? result.mutateOperationResponses.length : 0}`);
