import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';

async function bundled(path) {
  const result = await build({ entryPoints: [path], bundle: true, format: 'esm', platform: 'node', write: false });
  return import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].text).toString('base64'));
}

const {
  ENDFIELD_GUIDE_LANGUAGES,
  endfieldAlternates,
  endfieldGuidePath,
  endfieldVisitorLanguage,
} = await bundled('src/lib/endfield-guides.ts');
const { GET } = await bundled('src/pages/guides/endfield-pc-installation.ts');

assert.equal(endfieldAlternates.length, ENDFIELD_GUIDE_LANGUAGES.length + 1);
for (const lang of ENDFIELD_GUIDE_LANGUAGES) {
  const path = endfieldGuidePath(lang);
  assert.equal(path, `/${lang.toLowerCase()}/guides/endfield-pc-installation`);
  assert.ok(endfieldAlternates.some((alt) => alt.lang === lang && alt.href === `https://nexrivium.com${path}`));
  assert.ok(
    readFileSync(`src/pages/${lang.toLowerCase()}/guides/endfield-pc-installation.astro`, 'utf8').includes('D1CampaignArticle'),
    `Localized Endfield route for ${lang} must render via D1CampaignArticle`,
  );
}
assert.ok(endfieldAlternates.some((alt) => alt.lang === 'x-default' && alt.href === 'https://nexrivium.com/en/guides/endfield-pc-installation'));

const humanUa = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
for (const [country, header, expected] of [
  ['PL', 'en', 'pl'],
  ['IT', 'en', 'it'],
  ['TW', 'en', 'zh-TW'],
  ['HK', 'en', 'zh-TW'],
  ['MO', 'en', 'zh-TW'],
  ['JP', 'en', 'ja'],
  ['US', 'pl;q=0.2,en;q=0.9', 'en'],
  ['CA', 'it;q=0.8,en;q=0.5', 'it'],
  ['US', 'zh-Hant;q=0.9,en;q=0.2', 'zh-TW'],
  ['US', 'zh-CN,en;q=0.8', 'en'],
  ['MA', 'fr', 'en'],
  ['US', 'pl;q=0,it;q=bad,en;q=0.5', 'en'],
]) {
  assert.equal(endfieldVisitorLanguage(country, header), expected);
  const url = new URL('https://nexrivium.com/guides/endfield-pc-installation?gclid=offline-test&utm_campaign=endfield');
  const response = GET({
    request: new Request(url, { headers: { 'user-agent': humanUa, 'cf-ipcountry': country, 'accept-language': header } }),
    url,
  });
  assert.equal(response.status, 302);
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(response.headers.get('Vary'), 'CF-IPCountry, Accept-Language');
  assert.equal(response.headers.get('Location'), endfieldGuidePath(expected) + url.search);
}

for (const botUa of [
  'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  'AdsBot-Google (+http://www.google.com/adsbot.html)',
  '',
]) {
  const url = new URL('https://nexrivium.com/guides/endfield-pc-installation?gclid=bot-test&utm_campaign=endfield');
  const response = GET({
    request: new Request(url, { headers: { ...(botUa ? { 'user-agent': botUa } : {}), 'cf-ipcountry': 'PL', 'accept-language': 'pl-PL,pl;q=0.9' } }),
    url,
  });
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(response.headers.get('Location'), `/en/guides/endfield-pc-installation${url.search}`);
}

console.log('PASS: Endfield locale routing (human 302 + bot 301 to /en/guides/endfield-pc-installation), alternates and D1CampaignArticle routes. No network.');
