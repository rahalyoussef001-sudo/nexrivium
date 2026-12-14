import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';

const helpersBundle = await build({
  stdin: {
    contents: [
      "export * from './src/lib/locales.ts';",
      "export * from './src/lib/ui-i18n.ts';",
    ].join('\n'),
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
});
const {
  SITE_LOCALES,
  INDEXABLE_LOCALES,
  NON_DEFAULT_LOCALES,
  LOCALE_META,
  localeDir,
  localizedPath,
  siteLanguageFromPath,
  parseAcceptLanguage,
  readLocaleCookie,
  homeAlternatesFor,
  tUi,
  categoryHubTitle,
  categoryHubDescription,
} = await import('data:text/javascript;base64,' + Buffer.from(helpersBundle.outputFiles[0].text).toString('base64'));

assert.equal(SITE_LOCALES.length, 25);
assert.equal(NON_DEFAULT_LOCALES.length, 24);
assert.equal(localeDir('ar'), 'rtl');
assert.equal(localeDir('ja'), 'ltr');

for (const code of SITE_LOCALES) {
  assert.ok(LOCALE_META[code]?.nativeName, `Missing nativeName for ${code}`);
  assert.ok(LOCALE_META[code]?.shortLabel, `Missing shortLabel for ${code}`);
  for (const key of [
    'Games', 'Guides', 'Reviews', 'Hardware', 'News',
    'Trending Games', 'All categories', 'Read next', 'PC games',
  ]) {
    const val = tUi(key, code);
    assert.ok(val && val.trim().length > 0, `Missing translation "${key}" for ${code}`);
  }
  for (const cat of ['guides', 'reviews', 'hardware', 'news']) {
    assert.ok(categoryHubDescription(cat, code).length > 10, `Missing hub description ${cat} for ${code}`);
  }
}

// Indexable locales must have unique category hub titles (<= 60 chars with brand) and >= 70-char meta descriptions
for (const cat of ['guides', 'reviews', 'hardware', 'news']) {
  const seenTitles = new Set();
  for (const code of INDEXABLE_LOCALES) {
    const title = `${categoryHubTitle(cat, code)} — Nexrivium`;
    assert.ok(title.length <= 60, `Category hub title too long for ${code}/${cat}: ${title}`);
    assert.ok(!seenTitles.has(title), `Duplicate category hub title for ${code}/${cat}: ${title}`);
    seenTitles.add(title);
    if (cat === 'guides' || cat === 'reviews') {
      const desc = categoryHubDescription(cat, code);
      assert.ok(desc.length >= 70, `Category hub description < 70 chars for ${code}/${cat} (${desc.length})`);
    }
  }
}
for (const code of INDEXABLE_LOCALES) {
  const homeDesc = tUi('PC gaming guides, game overviews and hardware explainers. Check each article for its sources, scope and limitations.', code);
  assert.ok(homeDesc.length >= 70, `Home description < 70 chars for ${code} (${homeDesc.length})`);
}

assert.equal(parseAcceptLanguage('ja-JP,ja;q=0.9,en;q=0.8'), 'ja');
assert.equal(parseAcceptLanguage('zh-TW,zh;q=0.9,en;q=0.8'), 'zh-tw');
assert.equal(parseAcceptLanguage('zh-Hant-HK,en;q=0.8'), 'zh-tw');
assert.equal(parseAcceptLanguage('no-NO,nb;q=0.9,en;q=0.8'), 'nb');
assert.equal(parseAcceptLanguage('en-US,en;q=0.9,fr;q=0.8'), 'en');
assert.equal(parseAcceptLanguage('fr;q=0,de;q=0.8'), 'de');
assert.equal(parseAcceptLanguage('xx-YY,zz;q=0.5'), null);
assert.equal(parseAcceptLanguage(''), null);

assert.equal(readLocaleCookie('foo=1; nx_lang=ja; bar=2'), 'ja');
assert.equal(readLocaleCookie('nx_lang=en'), 'en');
assert.equal(readLocaleCookie('nx_lang=xx'), null);

assert.equal(siteLanguageFromPath('/'), 'en');
assert.equal(siteLanguageFromPath('/guides'), 'en');
assert.equal(siteLanguageFromPath('/ja'), 'ja');
assert.equal(siteLanguageFromPath('/ja/'), 'ja');
assert.equal(siteLanguageFromPath('/zh-tw/guides'), 'zh-tw');
assert.equal(siteLanguageFromPath('/ar/games'), 'ar');
assert.equal(siteLanguageFromPath('/fr/guides/endfield-pc-installation'), 'fr');

assert.equal(localizedPath('/', 'en'), '/');
assert.equal(localizedPath('/', 'ja'), '/ja');
assert.equal(localizedPath('/guides', 'ja'), '/ja/guides');
assert.equal(localizedPath('/games', 'fr'), '/fr/games');
assert.equal(localizedPath('/#hardware', 'de'), '/de#hardware');
assert.equal(localizedPath('/about', 'ja'), '/about');

const alts = homeAlternatesFor('https://nexrivium.com');
assert.equal(alts.length, 5);
assert.equal(alts[0].lang, 'en');
assert.equal(alts.at(-1)?.lang, 'x-default');

// Test real compiled middleware Choice A behavior on `/` without modifying HTMLRewriter globals prematurely
const prevRewriter = globalThis.HTMLRewriter;
try {
  globalThis.HTMLRewriter = class {
    on() { return this; }
    transform(res) { return res; }
  };
  const compiled = await build({
    entryPoints: ['src/middleware.ts'],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    plugins: [{
      name: 'multilingual-mw-test',
      setup(builder) {
        builder.onResolve({ filter: /^astro:middleware$/ }, () => ({ path: 'middleware', namespace: 'mw-test' }));
        builder.onResolve({ filter: /^cloudflare:workers$/ }, () => ({ path: 'workers', namespace: 'mw-test' }));
        builder.onLoad({ filter: /.*/, namespace: 'mw-test' }, ({ path }) => ({
          contents: path === 'middleware' ? 'export const defineMiddleware = handler => handler;' : 'export const env = {};',
          loader: 'js',
        }));
      },
    }],
  });
  const { onRequest } = await import('data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].text).toString('base64'));
  const humanUa = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
  const okNext = async () => new Response('<html><body>ok</body></html>', { headers: { 'content-type': 'text/html' } });

  // 1. Human ja-JP on / -> 302 /ja preserving query
  {
    const url = new URL('https://nexrivium.com/?utm_source=ads&gclid=123');
    const res = await onRequest({ url, request: new Request(url, { headers: { 'user-agent': humanUa, 'accept-language': 'ja-JP,ja;q=0.9,en;q=0.8' } }) }, okNext);
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), 'https://nexrivium.com/ja?utm_source=ads&gclid=123');
  }
  // 2. Human fr-FR on / -> 302 /fr
  {
    const url = new URL('https://nexrivium.com/');
    const res = await onRequest({ url, request: new Request(url, { headers: { 'user-agent': humanUa, 'accept-language': 'fr-FR,fr;q=0.9' } }) }, okNext);
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), 'https://nexrivium.com/fr');
  }
  // 3. Human ar-MA on / -> 302 /ar
  {
    const url = new URL('https://nexrivium.com/');
    const res = await onRequest({ url, request: new Request(url, { headers: { 'user-agent': humanUa, 'accept-language': 'ar-MA,ar;q=0.9' } }) }, okNext);
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), 'https://nexrivium.com/ar');
  }
  // 4. Human en-US on / -> 200 (no redirect)
  {
    const url = new URL('https://nexrivium.com/');
    const res = await onRequest({ url, request: new Request(url, { headers: { 'user-agent': humanUa, 'accept-language': 'en-US,en;q=0.9' } }) }, okNext);
    assert.equal(res.status, 200);
  }
  // 5. Human ja-JP with nx_lang=en cookie on / -> 200 (respect explicit English choice)
  {
    const url = new URL('https://nexrivium.com/');
    const res = await onRequest({ url, request: new Request(url, { headers: { 'user-agent': humanUa, 'accept-language': 'ja-JP', cookie: 'nx_lang=en' } }) }, okNext);
    assert.equal(res.status, 200);
  }
  // 6. Human en-US with nx_lang=ko cookie on / -> 302 /ko
  {
    const url = new URL('https://nexrivium.com/');
    const res = await onRequest({ url, request: new Request(url, { headers: { 'user-agent': humanUa, 'accept-language': 'en-US', cookie: 'nx_lang=ko' } }) }, okNext);
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), 'https://nexrivium.com/ko');
  }
  // 7. Automated visitors (Googlebot, Bingbot, curl) with ja-JP on / -> 200 (never redirected)
  for (const botUa of [
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
    'curl/8.0.1',
  ]) {
    const url = new URL('https://nexrivium.com/');
    const res = await onRequest({ url, request: new Request(url, { headers: { 'user-agent': botUa, 'accept-language': 'ja-JP,ja;q=0.9' } }) }, okNext);
    assert.equal(res.status, 200, `${botUa} must never redirect on /`);
  }
  // 8. Human visiting /en/guides/endfield-pc-installation with Accept-Language: ja-JP -> 200 (articles never redirect)
  {
    const url = new URL('https://nexrivium.com/en/guides/endfield-pc-installation');
    const res = await onRequest({ url, request: new Request(url, { headers: { 'user-agent': humanUa, 'accept-language': 'ja-JP' } }) }, okNext);
    assert.equal(res.status, 200);
  }
} finally {
  if (prevRewriter === undefined) delete globalThis.HTMLRewriter;
  else globalThis.HTMLRewriter = prevRewriter;
}

// Regression check: editorial article listings remain unfiltered by GEO, while offer surfaces keep GEO gating.
for (const file of [
  'src/components/CategoryHubView.astro',
  'src/components/HomePageView.astro',
  'src/pages/search.astro',
  'src/pages/api/search.ts',
  'src/pages/[category]/[slug].astro',
  'src/components/D1CampaignArticle.astro',
]) {
  assert.ok(!readFileSync(file, 'utf8').includes('offerVisibilitySlugs'), `${file} must not filter editorial listings by offer GEO`);
}
assert.ok(readFileSync('src/lib/discovery-games.ts', 'utf8').includes('offerVisibilitySlugs'), 'discovery-games.ts must keep GEO gating on partner game catalog');
assert.ok(readFileSync('src/components/OfferSurface.astro', 'utf8').includes('selectOffer'), 'OfferSurface.astro must keep GEO gating on partner offers');

console.log('PASS multilingual home: 25 locales, RTL, Accept-Language weights, Choice A human-only root redirect & SEO bot safety');
