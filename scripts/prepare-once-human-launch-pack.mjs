import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const outDir = 'audits/nexrivium/paid-audit/2026-11-10/launch-pack-once-human';
mkdirSync(outDir, { recursive: true });

// Width helper for Google Ads: full-width (CJK) = 2 display characters, half-width = 1.
const width = s => [...s].reduce((n, ch) => n + (/[\u1100-\u11ff\u2e80-\ua4cf\uac00-\ud7af\uf900-\ufaff\uff01-\uff60\uffe0-\uffe6]/u.test(ch) ? 2 : 1), 0);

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

const campaignName = 'NXRV_Search_MultiGeo_OnceHuman_PC';
const finalUrlSuffix = 'utm_source=google&utm_medium=cpc&utm_campaign=' + campaignName + '&utm_content={creative}&utm_term={keyword}';

const budgetTempId = `customers/${customer}/campaignBudgets/-1`;
const campaignTempId = `customers/${customer}/campaigns/-2`;

const mutateOperations = [];

// 1. Budget: $20.00 / day = 20,000,000 micros
mutateOperations.push({
  campaignBudgetOperation: {
    create: {
      resourceName: budgetTempId,
      name: `${campaignName}_Budget`,
      amountMicros: '20000000',
      deliveryMethod: 'STANDARD',
      explicitlyShared: false
    }
  }
});

// 2. Campaign: TARGET_SPEND with $1.00 max CPC = 1,000,000 micros
mutateOperations.push({
  campaignOperation: {
    create: {
      resourceName: campaignTempId,
      name: campaignName,
      status: 'PAUSED', // Create paused initially for safety
      advertisingChannelType: 'SEARCH',
      campaignBudget: budgetTempId,
      targetSpend: {
        cpcBidCeilingMicros: '1000000'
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

// 3. Campaign Criteria: Geos (TW: 2158, HK: 2344, MO: 2446, US: 2840)
const geoConstants = ['2158', '2344', '2446', '2840'];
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

// 5. Ad Groups Configuration
const adGroupConfigs = [
  {
    tempId: `customers/${customer}/adGroups/-10`,
    name: 'OnceHuman_Download_ZH',
    finalUrl: 'https://nexrivium.com/zh-tw/reviews/once-human',
    keywords: [
      { text: '七日世界 下載', matchType: 'EXACT' },
      { text: '七日世界 下載', matchType: 'PHRASE' },
      { text: 'once human 下載', matchType: 'EXACT' },
      { text: 'once human 下載', matchType: 'PHRASE' },
      { text: '七日世界 免費下載', matchType: 'EXACT' },
      { text: '七日世界 免費下載', matchType: 'PHRASE' },
      { text: '七日世界 下載 pc', matchType: 'EXACT' },
      { text: '七日世界 下載 pc', matchType: 'PHRASE' }
    ],
    headlines: [
      { text: '七日世界：Once Human', pinnedField: 'HEADLINE_1' },
      { text: '免費下載 Windows 電腦版' },
      { text: 'PC 版官方伺服器指南' },
      { text: '超自然末日生存 RPG' },
      { text: '查看 Windows 配備需求' },
      { text: '探索全新異常世界' },
      { text: '基地建造與武器校準' },
      { text: 'Steam 與獨立啟動器' },
      { text: 'Nexrivium 獨立評測' },
      { text: '立即下載免費遊玩' }
    ],
    descriptions: [
      { text: '《七日世界》Once Human Windows PC 版下載與伺服器指南。查看配備需求與開局須知。' },
      { text: '超自然開放世界生存 RPG！前往 Nexrivium 閱讀 PC 版事前下載與伺服器選擇指南。' },
      { text: '準備踏入被星塵侵蝕的末日世界！查看 PC 系統需求、儲存空間與新手資源採集攻略。' },
      { text: '探索領地建造、據點防禦與武器校準藍圖。立即查看獨立安裝與伺服器加入步驟。' }
    ],
    path1: 'once-human',
    path2: 'pc-download'
  },
  {
    tempId: `customers/${customer}/adGroups/-11`,
    name: 'OnceHuman_PC_Guides_ZH',
    finalUrl: 'https://nexrivium.com/zh-tw/reviews/once-human',
    keywords: [
      { text: '七日世界 pc', matchType: 'EXACT' },
      { text: '七日世界 pc', matchType: 'PHRASE' },
      { text: '七日世界 電腦版', matchType: 'EXACT' },
      { text: '七日世界 電腦版', matchType: 'PHRASE' },
      { text: '七日世界 系統需求', matchType: 'EXACT' },
      { text: '七日世界 系統需求', matchType: 'PHRASE' },
      { text: '七日世界 攻略', matchType: 'EXACT' },
      { text: '七日世界 攻略', matchType: 'PHRASE' },
      { text: 'once human 攻略', matchType: 'EXACT' },
      { text: 'once human 攻略', matchType: 'PHRASE' }
    ],
    headlines: [
      { text: '七日世界 PC 版入門', pinnedField: 'HEADLINE_1' },
      { text: 'Windows 系統配備規格' },
      { text: '伺服器與劇本規則解析' },
      { text: '免費遊玩末日生存' },
      { text: '基地生產防禦全指南' },
      { text: '星塵源質採集教學' },
      { text: '武器校準藍圖整理' },
      { text: '支援 Windows 10/11' },
      { text: '新手開荒生存必讀' },
      { text: 'Nexrivium 完整攻略' }
    ],
    descriptions: [
      { text: '想在電腦上順暢遊玩《七日世界》？完整整理 Windows 系統規格、顯卡需求與伺服器選擇。' },
      { text: '深入了解劇本規則、星塵源質採集與領地建造！前往 Nexrivium 閱讀最新 PC 攻略。' },
      { text: '檢查你的電腦是否滿足最低與推薦配備。支援 Windows 平台，掌握生存開局核心情報。' },
      { text: '末日多人連線生存冒險。查看武器校準藍圖製作、領地生產線配置與開荒新手指南。' }
    ],
    path1: 'once-human',
    path2: 'pc-guide'
  },
  {
    tempId: `customers/${customer}/adGroups/-12`,
    name: 'OnceHuman_Download_US_EN',
    finalUrl: 'https://nexrivium.com/reviews/once-human',
    keywords: [
      { text: 'once human download', matchType: 'EXACT' },
      { text: 'once human download', matchType: 'PHRASE' },
      { text: 'once human steam', matchType: 'EXACT' },
      { text: 'once human steam', matchType: 'PHRASE' },
      { text: 'once human pc download', matchType: 'EXACT' },
      { text: 'once human pc download', matchType: 'PHRASE' },
      { text: 'once human review', matchType: 'EXACT' },
      { text: 'once human review', matchType: 'PHRASE' },
      { text: 'once human system requirements', matchType: 'EXACT' },
      { text: 'once human system requirements', matchType: 'PHRASE' }
    ],
    headlines: [
      { text: 'Once Human on PC', pinnedField: 'HEADLINE_1' },
      { text: 'Free Windows Download' },
      { text: 'Official PC Client & Steam' },
      { text: 'Check System Requirements' },
      { text: 'Multiplayer Survival RPG' },
      { text: 'Servers & Scenario Guide' },
      { text: 'Base Building & Weapon Mods' },
      { text: 'Beginner Starting Tips' },
      { text: 'Nexrivium Independent Review' },
      { text: 'Play Free on PC Now' }
    ],
    descriptions: [
      { text: 'Complete Once Human PC setup & server guide. Check system requirements & game features.' },
      { text: 'Download Once Human for Windows. Explore supernatural survival, base building & PvP.' },
      { text: 'Get ready for your first season. Review account options, server types & essential tips.' },
      { text: 'Free-to-play post-apocalyptic open world survival. Read our full PC review & guides.' }
    ],
    path1: 'once-human',
    path2: 'pc-review'
  }
];

// Validate character limits for all headlines and descriptions
console.log('Validating ad copy character limits...');
for (const ag of adGroupConfigs) {
  for (const h of ag.headlines) {
    const w = width(h.text);
    if (w > 30) throw new Error(`Headline too long in ${ag.name} (${w} > 30): "${h.text}"`);
  }
  for (const d of ag.descriptions) {
    const w = width(d.text);
    if (w > 90) throw new Error(`Description too long in ${ag.name} (${w} > 90): "${d.text}"`);
  }
}
console.log('All ad copies pass Google Ads character/width constraints (Headlines <= 30, Descriptions <= 90).');

// Build mutate operations for AdGroups, Keywords, and RSAs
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
          finalUrls: [ag.finalUrl],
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

console.log(`Total mutate operations built: ${mutateOperations.length}`);

// Test with validateOnly: true
console.log('Validating with Google Ads API (validateOnly: true)...');
const res = await fetch(`${base}customers/${customer}/googleAds:mutate`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    mutateOperations,
    partialFailure: false,
    validateOnly: true
  })
});

const result = await res.json();
if (res.ok) {
  console.log('VALIDATION SUCCESSFUL! Google Ads API accepted all operations without error.');
  writeFileSync(`${outDir}/validated-launch-pack.json`, JSON.stringify({ mutateOperations, result }, null, 2), 'utf8');
} else {
  console.error('Validation failed with status:', res.status);
  console.error(JSON.stringify(result, null, 2));
  process.exit(1);
}

