import fs from 'node:fs';

const envFile = fs.readFileSync('.env.dataforseo', 'utf8');
const login = envFile.match(/DATAFORSEO_LOGIN=(.*)/)?.[1]?.trim();
const pass = envFile.match(/DATAFORSEO_PASSWORD=(.*)/)?.[1]?.trim();
const auth = 'Basic ' + Buffer.from(login + ':' + pass).toString('base64');

const keywords = [
  // PC Optimization
  "pc optimization for gaming",
  "windows 11 gaming settings",
  "how to increase fps pc",
  "shader stutter fix",
  "dlss 4 vs fsr 4",
  "rtx 5080 settings",
  "8000hz mouse input lag",
  // Once Human
  "once human pc",
  "once human guide",
  "once human stardust source",
  "once human weapon calibration",
  "once human base building",
  // Arknights Endfield
  "arknights endfield pc",
  "arknights endfield download",
  "arknights endfield guide",
  "arknights endfield tier list",
  "arknights endfield factory",
  // Neverness to Everness
  "neverness to everness pc",
  "neverness to everness download",
  "nte tier list",
  "nte beginner guide",
  // Where Winds Meet
  "where winds meet pc",
  "where winds meet guide",
  "where winds meet fps",
  "where winds meet combat",
  // Hardware
  "best gaming mouse 2026",
  "best oled gaming monitor",
  "best gaming keyboard 2026",
  "budget gaming monitor under 300",
  // Free to play
  "best free pc games 2026",
  "free coop pc games",
  "mech arena pc"
];

console.log(`Querying DataForSEO for ${keywords.length} keywords in US (en)...`);

const payload = [{
  location_code: 2840, // United States
  language_code: "en",
  keywords: keywords
}];

const res = await fetch('https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live', {
  method: 'POST',
  headers: {
    Authorization: auth,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(payload)
});

const data = await res.json();
console.log('Status code:', data.status_code);
console.log('Cost USD:', data.cost);

if (data.status_code === 20000 && data.tasks?.[0]?.result) {
  const results = data.tasks[0].result;
  const output = results.map(r => ({
    keyword: r.keyword,
    search_volume: r.search_volume || 0,
    cpc: r.cpc || 0,
    competition: r.competition || 'LOW',
    competition_index: r.competition_index || 0,
    monthly_searches: r.monthly_searches?.slice(0, 3) || []
  })).sort((a, b) => b.search_volume - a.search_volume);

  fs.writeFileSync('audits/nexrivium/keyword-research/2026-10-27-pillar-audit.json', JSON.stringify(output, null, 2));
  console.log(`Saved ${output.length} results to audits/nexrivium/keyword-research/2026-10-27-pillar-audit.json`);

  for (const item of output) {
    console.log(`${item.keyword.padEnd(35)} | Vol: ${String(item.search_volume).padStart(6)} | CPC: $${item.cpc.toFixed(2).padStart(5)} | Comp: ${item.competition}`);
  }
} else {
  console.error('Error in response:', JSON.stringify(data));
}
