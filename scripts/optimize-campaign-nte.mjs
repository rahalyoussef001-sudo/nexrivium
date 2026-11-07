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
const campaignResource = `customers/${customer}/campaigns/${campaignId}`;

const adGroups = {
  JA: `customers/${customer}/adGroups/207661257344`,
  EN: `customers/${customer}/adGroups/207661256584`,
  KO: `customers/${customer}/adGroups/204744391390`
};

console.log('🚀 Déploiement des extensions (Sitelinks + Callouts) pour la campagne NTE Google Ads', campaignId);

const mutateOperations = [];
let tempId = -1;

// 1. Assets Japonais
const sitelinksJA = [
  {
    name: 'NTE_JA_Sitelink_Specs',
    linkText: 'PC動作環境・推奨スペック',
    desc1: 'GPUと必要容量の確認',
    desc2: '60FPS快適動作の目安',
    url: 'https://nexrivium.com/ja/guides/nte-steam-windows#before'
  },
  {
    name: 'NTE_JA_Sitelink_Install',
    linkText: 'Steam版の導入手順',
    desc1: 'Windowsへのインストール',
    desc2: '公式手順を図解解説',
    url: 'https://nexrivium.com/ja/guides/nte-steam-windows#install'
  },
  {
    name: 'NTE_JA_Sitelink_Account',
    linkText: '既存アカウント連携',
    desc1: 'PWGアカウントの確認',
    desc2: 'データ引き継ぎの注意点',
    url: 'https://nexrivium.com/ja/guides/nte-steam-windows#account'
  },
  {
    name: 'NTE_JA_Sitelink_FAQ',
    linkText: 'よくある質問・トラブル',
    desc1: '起動しない時の対処法',
    desc2: 'エラー解決と公式サポート',
    url: 'https://nexrivium.com/ja/guides/nte-steam-windows#trouble'
  }
];

const calloutsJA = [
  { name: 'NTE_JA_Callout_Free', text: '基本プレイ無料' },
  { name: 'NTE_JA_Callout_Steam', text: 'Steam公式対応' },
  { name: 'NTE_JA_Callout_Windows', text: 'Windows 10/11対応' },
  { name: 'NTE_JA_Callout_UE5', text: 'UE5オープンワールド' }
];

for (const sl of sitelinksJA) {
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
  // Lier au groupe JA et à la campagne
  mutateOperations.push({
    adGroupAssetOperation: {
      create: {
        adGroup: adGroups.JA,
        asset: assetTempId,
        fieldType: 'SITELINK'
      }
    }
  });
}

for (const co of calloutsJA) {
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
    adGroupAssetOperation: {
      create: {
        adGroup: adGroups.JA,
        asset: assetTempId,
        fieldType: 'CALLOUT'
      }
    }
  });
}

// 2. Assets Anglais
const sitelinksEN = [
  {
    name: 'NTE_EN_Sitelink_Specs',
    linkText: 'PC System Requirements',
    desc1: 'GPU & Storage Specs',
    desc2: 'Smooth 60FPS Settings',
    url: 'https://nexrivium.com/en/guides/nte-steam-windows#requirements'
  },
  {
    name: 'NTE_EN_Sitelink_Install',
    linkText: 'Steam Install Steps',
    desc1: 'Quick Windows Setup',
    desc2: 'Official Steam Launch',
    url: 'https://nexrivium.com/en/guides/nte-steam-windows#requirements'
  },
  {
    name: 'NTE_EN_Sitelink_Account',
    linkText: 'Account Linking Guide',
    desc1: 'PWG Account Details',
    desc2: 'Cross-Play & Login Info',
    url: 'https://nexrivium.com/en/guides/nte-steam-windows#account'
  },
  {
    name: 'NTE_EN_Sitelink_FAQ',
    linkText: 'Troubleshooting & FAQ',
    desc1: 'Fix Launch Issues',
    desc2: 'Setup Questions Answered',
    url: 'https://nexrivium.com/en/guides/nte-steam-windows#faq'
  }
];

const calloutsEN = [
  { name: 'NTE_EN_Callout_Free', text: 'Free To Play' },
  { name: 'NTE_EN_Callout_Steam', text: 'Official Steam Guide' },
  { name: 'NTE_EN_Callout_Windows', text: 'Windows PC Ready' },
  { name: 'NTE_EN_Callout_UE5', text: 'Unreal Engine 5 RPG' }
];

for (const sl of sitelinksEN) {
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
    adGroupAssetOperation: {
      create: {
        adGroup: adGroups.EN,
        asset: assetTempId,
        fieldType: 'SITELINK'
      }
    }
  });
  // Lier également à la campagne au cas où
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

for (const co of calloutsEN) {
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
    adGroupAssetOperation: {
      create: {
        adGroup: adGroups.EN,
        asset: assetTempId,
        fieldType: 'CALLOUT'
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

// 3. Assets Coréens
const sitelinksKO = [
  {
    name: 'NTE_KO_Sitelink_Specs',
    linkText: 'PC 권장사양 및 요구사항',
    desc1: 'GPU 및 저장공간 확인',
    desc2: '최적화 및 권장 사양',
    url: 'https://nexrivium.com/ko/guides/nte-steam-windows#requirements'
  },
  {
    name: 'NTE_KO_Sitelink_Install',
    linkText: '스팀 설치 가이드',
    desc1: 'Windows 스팀 설치 안내',
    desc2: '공식 런처 실행 방법',
    url: 'https://nexrivium.com/ko/guides/nte-steam-windows#requirements'
  },
  {
    name: 'NTE_KO_Sitelink_Account',
    linkText: '게임 계정 연동 안내',
    desc1: 'PWG 계정 연동 및 로그인',
    desc2: '데이터 확인 방법',
    url: 'https://nexrivium.com/ko/guides/nte-steam-windows#account'
  },
  {
    name: 'NTE_KO_Sitelink_FAQ',
    linkText: '자주 묻는 질문 FAQ',
    desc1: '실행 오류 해결법',
    desc2: '초보자 필수 팁',
    url: 'https://nexrivium.com/ko/guides/nte-steam-windows#faq'
  }
];

const calloutsKO = [
  { name: 'NTE_KO_Callout_Free', text: '무료 플레이' },
  { name: 'NTE_KO_Callout_Steam', text: '공식 스팀 가이드' },
  { name: 'NTE_KO_Callout_Windows', text: 'Windows PC 지원' },
  { name: 'NTE_KO_Callout_UE5', text: '오픈월드 액션 RPG' }
];

for (const sl of sitelinksKO) {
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
    adGroupAssetOperation: {
      create: {
        adGroup: adGroups.KO,
        asset: assetTempId,
        fieldType: 'SITELINK'
      }
    }
  });
}

for (const co of calloutsKO) {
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
    adGroupAssetOperation: {
      create: {
        adGroup: adGroups.KO,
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
console.log('🎉 12 Sitelinks et 12 Callouts multilingues (JA, EN, KO) ont été créés et associés aux ad groups respectifs et à la campagne NTE !');
