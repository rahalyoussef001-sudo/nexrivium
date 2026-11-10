import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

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

const oldAds = [
  `customers/${customer}/adGroupAds/201403571265~831230624378`,
  `customers/${customer}/adGroupAds/204762538729~831230624591`,
  `customers/${customer}/adGroupAds/205771945167~831150713719`
];

const newAds = [
  {
    adGroup: `customers/${customer}/adGroups/201403571265`,
    finalUrl: 'https://nexrivium.com/zh-tw/reviews/once-human',
    headlines: [
      { text: '七日世界 官方免費下載', pinnedField: 'HEADLINE_1' },
      { text: '立即下載 Windows 電腦版', pinnedField: 'HEADLINE_2' },
      { text: '免費用戶端 快速安裝' },
      { text: 'PC 版正版官方載點' },
      { text: '超自然生存 免費暢玩' },
      { text: '支援 Windows 10/11' },
      { text: '開荒領取新手專屬物資' },
      { text: '官方伺服器 極速下載' },
      { text: '高畫質流暢遊玩 PC 版' },
      { text: '點擊取得免費安裝檔' }
    ],
    descriptions: [
      { text: '立即免費下載《七日世界》Windows 電腦版！超自然開放世界末日生存，點擊取得官方安裝檔。' },
      { text: '支援 Windows 10/11 平台。高幀率流暢生存戰鬥，立即點擊下載客戶端，開局免費領取新手物資。' },
      { text: '探索末日異變世界，領地建造、據點防禦與組隊生存。前往 Nexrivium 取得最新官方安全載點。' },
      { text: '100% 免費遊玩多人連線生存 RPG。查看電腦系統需求，立即下載開始你的冒險旅途。' }
    ],
    path1: 'once-human',
    path2: 'download'
  },
  {
    adGroup: `customers/${customer}/adGroups/204762538729`,
    finalUrl: 'https://nexrivium.com/zh-tw/reviews/once-human',
    headlines: [
      { text: '七日世界 PC 版免費安裝', pinnedField: 'HEADLINE_1' },
      { text: '立即下載 官方電腦版', pinnedField: 'HEADLINE_2' },
      { text: 'Windows 10/11 載點' },
      { text: '免費遊玩 終極生存 RPG' },
      { text: '新手開荒 伺服器指南' },
      { text: '查看配備 立即安裝' },
      { text: '極速下載 搶先入服' },
      { text: '基地建造與武器強化' },
      { text: '領取開局專屬新手包' },
      { text: '點擊獲取 PC 正版檔案' }
    ],
    descriptions: [
      { text: '想在電腦上玩《七日世界》？完整整理配備需求，提供 Windows 正版載點，點擊立即免費下載。' },
      { text: '免費用戶端快速下載！支援 Windows 10/11，高畫質流暢戰鬥，開局領取新手生存物資。' },
      { text: '深入劇本規則、據點防禦與星塵採集！立即前往下載 PC 官方版，加入全球末日生存戰。' },
      { text: '官方推薦獨立客戶端。查看最佳流暢畫質設定，點擊直接下載 Windows 平台免費安裝檔。' }
    ],
    path1: 'once-human',
    path2: 'pc-play'
  },
  {
    adGroup: `customers/${customer}/adGroups/205771945167`,
    finalUrl: 'https://nexrivium.com/reviews/once-human',
    headlines: [
      { text: 'Once Human - Free Download', pinnedField: 'HEADLINE_1' },
      { text: 'Download Free on Windows PC', pinnedField: 'HEADLINE_2' },
      { text: 'Play Free on PC Today' },
      { text: 'Official PC Client Download' },
      { text: 'Fast & Safe Windows Install' },
      { text: 'Join Millions Playing Free' },
      { text: 'Instant PC Game Download' },
      { text: 'Supports Windows 10 & 11' },
      { text: 'Free Post-Apocalyptic RPG' },
      { text: 'Claim Free Beginner Rewards' }
    ],
    descriptions: [
      { text: 'Download Once Human free on Windows PC. Fast official installer, jump in & play today.' },
      { text: 'Free-to-play supernatural survival RPG. Click to get the official PC client now.' },
      { text: 'Build territories, fight deviants & survive with friends. Free download for Windows.' },
      { text: 'High-FPS desktop PC gaming experience. Check system specs & start your free download now.' }
    ],
    path1: 'once-human',
    path2: 'pc-download'
  }
];

// Validate lengths
for (const a of newAds) {
  for (const h of a.headlines) {
    const w = width(h.text);
    if (w > 30) throw new Error(`Headline too wide (${w} > 30): "${h.text}"`);
  }
  for (const d of a.descriptions) {
    const w = width(d.text);
    if (w > 90) throw new Error(`Description too wide (${w} > 90): "${d.text}"`);
  }
}
console.log('All headlines and descriptions are strictly valid within limits.');

const mutateOperations = [];

// 1. Remove old ads
for (const oldAd of oldAds) {
  mutateOperations.push({
    adGroupAdOperation: {
      remove: oldAd
    }
  });
}

// 2. Create new download-incentivized RSAs
for (const a of newAds) {
  mutateOperations.push({
    adGroupAdOperation: {
      create: {
        adGroup: a.adGroup,
        status: 'ENABLED',
        ad: {
          finalUrls: [a.finalUrl],
          responsiveSearchAd: {
            headlines: a.headlines,
            descriptions: a.descriptions,
            path1: a.path1,
            path2: a.path2
          }
        }
      }
    }
  });
}

console.log(`Executing live replacement of ${oldAds.length} ads with ${newAds.length} new download RSAs...`);

const testRes = await fetch(`${base}customers/${customer}/googleAds:mutate`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    mutateOperations,
    partialFailure: false,
    validateOnly: false
  })
});

const testJson = await testRes.json();
if (!testRes.ok) {
  console.error('MUTATION FAILED:', JSON.stringify(testJson, null, 2));
  process.exit(1);
}

console.log('LIVE REPLACEMENT SUCCESSFUL!');
const created = testJson.mutateOperationResponses?.filter(r => r.adGroupAdResult);
console.log('Created Ad Group Ads:', JSON.stringify(created, null, 2));
