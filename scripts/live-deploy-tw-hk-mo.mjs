import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const outDir = 'audits/nexrivium/paid-audit/2026-10-18/launch-pack-tw-hk-mo';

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
const base = 'https://googleads.googleapis.com/v25/';
const headers = {
  'Authorization': `Bearer ${tokenData.access_token}`,
  'developer-token': creds.developer_token,
  'Content-Type': 'application/json'
};

const campaignName = 'NXRV_Search_TW_HK_MO_Endfield_PC';
const finalUrl = 'https://nexrivium.com/zh-tw/guides/endfield-pc-installation';
const finalUrlSuffix = 'utm_source=google&utm_medium=cpc&utm_campaign=' + campaignName + '&utm_content={creative}&utm_term={keyword}';

const budgetTempId = `customers/${customer}/campaignBudgets/-1`;
const campaignTempId = `customers/${customer}/campaigns/-2`;

const mutateOperations = [];

// 1. Budget ($15/day = 15,000,000 micros)
mutateOperations.push({
  campaignBudgetOperation: {
    create: {
      resourceName: budgetTempId,
      name: `${campaignName}_Budget`,
      amountMicros: '15000000',
      deliveryMethod: 'STANDARD',
      explicitlyShared: false
    }
  }
});

// 2. Campaign (TARGET_SPEND with $1.50 cap = 1,500,000 micros)
mutateOperations.push({
  campaignOperation: {
    create: {
      resourceName: campaignTempId,
      name: campaignName,
      status: 'ENABLED',
      advertisingChannelType: 'SEARCH',
      campaignBudget: budgetTempId,
      targetSpend: {
        cpcBidCeilingMicros: '1500000'
      },
      networkSettings: {
        targetGoogleSearch: true,
        targetSearchNetwork: false,
        targetContentNetwork: false,
        targetPartnerSearchNetwork: false
      },
      geoTargetTypeSetting: {
        positiveGeoTargetType: 'PRESENCE'
      },
      finalUrlSuffix: finalUrlSuffix,
      containsEuPoliticalAdvertising: 'DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING'
    }
  }
});

// 3. Campaign Criteria: Geos (TW, HK, MO)
const geoConstants = ['2158', '2344', '2446'];
for (const geo of geoConstants) {
  mutateOperations.push({
    campaignCriterionOperation: {
      create: {
        campaign: campaignTempId,
        location: {
          geoTargetConstant: `geoTargetConstants/${geo}`
        }
      }
    }
  });
}

// 4. Campaign Criteria: Languages (zh_TW: 1018, zh_CN: 1017, en: 1000)
const langConstants = ['1018', '1017', '1000'];
for (const lang of langConstants) {
  mutateOperations.push({
    campaignCriterionOperation: {
      create: {
        campaign: campaignTempId,
        language: {
          languageConstant: `languageConstants/${lang}`
        }
      }
    }
  });
}

// 5. Campaign Criteria: Device Exclusions (Mobile -100%, Tablet -100%)
mutateOperations.push(
  {
    campaignCriterionOperation: {
      create: {
        campaign: campaignTempId,
        device: { type: 'MOBILE' },
        bidModifier: 0
      }
    }
  },
  {
    campaignCriterionOperation: {
      create: {
        campaign: campaignTempId,
        device: { type: 'TABLET' },
        bidModifier: 0
      }
    }
  }
);

// 6. Campaign Criteria: Negative Keywords
const negativeTerms = [
  'android', 'ios', 'apk', 'iphone', 'ipad', '手機', '手遊', '模擬器',
  'bluestacks', 'ldplayer', '夜神', '雷電', '雷電模擬器', '夜神模擬器',
  'ps5', 'ps4', 'playstation', 'xbox', 'switch', 'nintendo',
  'steam', 'epic games',
  '外掛', '修改器', '破解', '虛寶碼', '兌換碼', '禮包碼', '初始號', '買號', '賣號', '首抽號',
  '巴哈', '巴哈姆特', 'ptt', 'dcard', 'wiki', '桌布', 'wallpaper', 'cosplay', '同人', '聲優', 'cv', 'ost', '音樂'
];

for (const neg of negativeTerms) {
  mutateOperations.push({
    campaignCriterionOperation: {
      create: {
        campaign: campaignTempId,
        negative: true,
        keyword: {
          text: neg,
          matchType: 'PHRASE'
        }
      }
    }
  });
}

// 7. Ad Groups & Keywords & Ads
const adGroupConfigs = [
  {
    tempId: `customers/${customer}/adGroups/-10`,
    name: 'Endfield_Download_ZH',
    keywords: [
      { text: '終末地 下載', matchType: 'EXACT' },
      { text: '終末地 下載', matchType: 'PHRASE' },
      { text: '明日方舟 終末地 下載', matchType: 'EXACT' },
      { text: '明日方舟 終末地 下載', matchType: 'PHRASE' },
      { text: '終末地 免費下載', matchType: 'EXACT' },
      { text: '終末地 免費下載', matchType: 'PHRASE' },
      { text: '終末地 下載 pc', matchType: 'EXACT' },
      { text: '終末地 下載 pc', matchType: 'PHRASE' }
    ],
    headlines: [
      { text: '明日方舟：終末地', pinnedField: 'HEADLINE_1' },
      { text: '免費下載 Windows 版' },
      { text: 'PC 版官方事前下載' },
      { text: '終末地 電腦版安裝教學' },
      { text: '查看 Windows 系統需求' },
      { text: '新玩家送 140 抽福利' },
      { text: '3D 即時策略 RPG' },
      { text: '探索塔衛二全新世界' },
      { text: 'Nexrivium 遊戲指南' },
      { text: '立即了解 PC 版指南' }
    ],
    descriptions: [
      { text: '《明日方舟：終末地》Windows PC 版下載與安裝教學。查看硬體配備與新玩家專屬福利。' },
      { text: 'GRYPHLINE 全新 3D 即時策略 RPG。立即前往 Nexrivium 閱讀 PC 版事前下載與安裝指南。' },
      { text: '準備踏上塔衛二！查看最新 PC 系統需求與儲存空間，快速了解新玩家福利與下載流程。' },
      { text: '探索即時戰略戰鬥與自動化基建。點擊查看 PC 版獨立安裝說明，無縫啟程你的終末地冒險。' }
    ],
    path1: 'endfield',
    path2: 'pc-download'
  },
  {
    tempId: `customers/${customer}/adGroups/-11`,
    name: 'Endfield_PC_Requirements_ZH',
    keywords: [
      { text: '終末地 pc', matchType: 'EXACT' },
      { text: '終末地 pc', matchType: 'PHRASE' },
      { text: '終末地 電腦版', matchType: 'EXACT' },
      { text: '終末地 電腦版', matchType: 'PHRASE' },
      { text: '終末地 系統需求', matchType: 'EXACT' },
      { text: '終末地 系統需求', matchType: 'PHRASE' },
      { text: '明日方舟 終末地 pc', matchType: 'EXACT' },
      { text: '明日方舟 終末地 pc', matchType: 'PHRASE' },
      { text: '終末地 windows', matchType: 'EXACT' },
      { text: '終末地 windows', matchType: 'PHRASE' }
    ],
    headlines: [
      { text: '明日方舟：終末地', pinnedField: 'HEADLINE_1' },
      { text: 'PC 版系統配備需求' },
      { text: 'Windows 電腦版安裝指南' },
      { text: '免費遊玩 3D 策略 RPG' },
      { text: '終末地 PC 硬體規格表' },
      { text: '開服預約送 140 抽' },
      { text: '支援 Windows 10/11' },
      { text: '快速了解安裝步驟' },
      { text: 'Nexrivium 電腦版教學' },
      { text: '準備踏上塔衛二拓荒' }
    ],
    descriptions: [
      { text: '想在電腦上暢玩《明日方舟：終末地》？完整整理 Windows 系統配備規格、顯卡需求與硬碟空間。' },
      { text: '深入了解遊戲玩法與自動化工業建造！前往 Nexrivium 閱讀詳細 PC 安裝教學與新手須知。' },
      { text: '檢查你的電腦是否滿足最低與建議配備需求。支援 Windows 平台，掌握第一手事前下載情報。' },
      { text: 'GRYPHLINE 跨平台新作，專為 PC 玩家打造的高畫質體驗。查看安裝流程與領取開服福利。' }
    ],
    path1: 'endfield',
    path2: 'pc-specs'
  },
  {
    tempId: `customers/${customer}/adGroups/-12`,
    name: 'Endfield_Download_PC_EN',
    keywords: [
      { text: 'arknights endfield download', matchType: 'EXACT' },
      { text: 'arknights endfield download', matchType: 'PHRASE' },
      { text: 'arknights endfield pc download', matchType: 'EXACT' },
      { text: 'arknights endfield pc download', matchType: 'PHRASE' },
      { text: 'endfield pc', matchType: 'EXACT' },
      { text: 'endfield pc', matchType: 'PHRASE' },
      { text: 'endfield download pc', matchType: 'EXACT' },
      { text: 'endfield download pc', matchType: 'PHRASE' },
      { text: 'endfield system requirements', matchType: 'EXACT' },
      { text: 'endfield system requirements', matchType: 'PHRASE' }
    ],
    headlines: [
      { text: 'Arknights: Endfield', pinnedField: 'HEADLINE_1' },
      { text: 'PC Installation Guide' },
      { text: 'Free to Play on Windows' },
      { text: 'Check PC Requirements' },
      { text: 'Step-by-Step PC Setup' },
      { text: 'Up to 140 Free Pulls' },
      { text: '3D Real-Time Strategy' },
      { text: 'Independent Game Guide' },
      { text: 'Nexrivium Endfield Hub' },
      { text: 'Download on Windows PC' }
    ],
    descriptions: [
      { text: 'Complete Arknights: Endfield PC installation guide. Check official specs and rewards.' },
      { text: 'Get ready for Talos-II on Windows PC. Review storage, GPU requirements, and setup steps.' },
      { text: 'Real-time combat and automated factory building. Read our comprehensive independent guide.' },
      { text: 'Free-to-play tactical RPG on Windows. View system specifications and launch guide now.' }
    ],
    path1: 'endfield',
    path2: 'pc-guide'
  },
  {
    tempId: `customers/${customer}/adGroups/-13`,
    name: 'Endfield_Brand_Core_ZH',
    keywords: [
      { text: '明日方舟 終末地', matchType: 'EXACT' },
      { text: 'arknights endfield', matchType: 'EXACT' }
    ],
    headlines: [
      { text: '明日方舟：終末地', pinnedField: 'HEADLINE_1' },
      { text: 'PC 版官方安裝指南' },
      { text: '免費遊玩 Windows 版' },
      { text: '查看電腦配備需求' },
      { text: '開服福利送 140 抽' },
      { text: '全新 3D 策略 RPG' },
      { text: '事前下載與安裝教學' },
      { text: '塔衛二探索啟程' },
      { text: 'Nexrivium 獨立指南' },
      { text: '立即閱讀 PC 版詳情' }
    ],
    descriptions: [
      { text: '《明日方舟：終末地》Windows PC 版事前下載與安裝指南。查看電腦硬體規格與新玩家福利。' },
      { text: '探索塔衛二世界，體驗即時戰略戰鬥與自動化設施建設。立即前往 Nexrivium 了解詳情。' },
      { text: 'GRYPHLINE 官方授權入口教學。支援 Windows PC 平台，掌握流暢遊玩的最佳系統設定。' },
      { text: '免費遊玩 3D 即時策略 RPG。查看遊戲特色、PC 規格需求與事前下載必讀資訊。' }
    ],
    path1: 'endfield',
    path2: 'pc-install'
  }
];

for (const ag of adGroupConfigs) {
  mutateOperations.push({
    adGroupOperation: {
      create: {
        resourceName: ag.tempId,
        campaign: campaignTempId,
        name: ag.name,
        status: 'ENABLED',
        type: 'SEARCH_STANDARD'
      }
    }
  });

  for (const kw of ag.keywords) {
    mutateOperations.push({
      adGroupCriterionOperation: {
        create: {
          adGroup: ag.tempId,
          status: 'ENABLED',
          keyword: {
            text: kw.text,
            matchType: kw.matchType
          }
        }
      }
    });
  }

  mutateOperations.push({
    adGroupAdOperation: {
      create: {
        adGroup: ag.tempId,
        status: 'ENABLED',
        ad: {
          finalUrls: [finalUrl],
          responsiveSearchAd: {
            headlines: ag.headlines,
            descriptions: ag.descriptions,
            path1: ag.path1,
            path2: ag.path2
          }
        }
      }
    }
  });
}

console.log(`Executing live mutation of ${mutateOperations.length} operations...`);

const mutateRes = await fetch(`${base}customers/${customer}/googleAds:mutate`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    mutateOperations,
    partialFailure: false,
    validateOnly: false
  })
});

const mutateJson = await mutateRes.json();
if (!mutateRes.ok) {
  console.error('LIVE MUTATION FAILED:', JSON.stringify(mutateJson, null, 2));
  process.exit(1);
}

console.log('LIVE MUTATION SUCCESSFUL!');
writeFileSync(`${outDir}/live-creation-receipt.json`, JSON.stringify(mutateJson, null, 2) + '\n', 'utf8');

// Find created campaign resource name
const campaignResult = mutateJson.mutateOperationResponses?.find(r => r.campaignResult)?.campaignResult;
console.log('Created Campaign Resource Name:', campaignResult?.resourceName);

// Verification query
const verifyRes = await fetch(`${base}customers/${customer}/googleAds:search`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    query: `SELECT campaign.id, campaign.name, campaign.status, campaign.primary_status, campaign_budget.amount_micros, campaign.target_spend.cpc_bid_ceiling_micros FROM campaign WHERE campaign.name = '${campaignName}'`
  })
});
const verifyJson = await verifyRes.json();
console.log('Verification Query Result:');
console.log(JSON.stringify(verifyJson.results, null, 2));
writeFileSync(`${outDir}/live-verification.json`, JSON.stringify(verifyJson, null, 2) + '\n', 'utf8');
