import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

const seoBuild = await build({
  entryPoints: ['src/lib/seo.ts'],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const { faqPageJsonLd, hreflangAlternates, toIso8601 } = await import(
  'data:text/javascript;base64,' + Buffer.from(seoBuild.outputFiles[0].text).toString('base64')
);

const require = createRequire(import.meta.url);
const utilBuild = await build({
  entryPoints: ['src/lib/util.ts'],
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'node',
});
const utilModule = { exports: {} };
new Function('exports', 'module', 'require', utilBuild.outputFiles[0].text)(utilModule.exports, utilModule, require);
const { estimateReadingMinutes, normalizeArticleHtml } = utilModule.exports;

assert.equal(toIso8601('2026-11-11 00:03:49'), '2026-11-11T00:03:49Z');
assert.equal(toIso8601('2026-11-16T00:21:28.648Z'), '2026-11-16T00:21:28Z');
assert.equal(toIso8601('2026-10-09'), '2026-10-09');
assert.equal(toIso8601(''), undefined);

const alternates = hreflangAlternates([
  { language: 'en', route_path: '/reviews/game' },
  { language: 'fr', route_path: '/fr/reviews/game' },
  { language: 'da', route_path: '/da/reviews/game' },
  { language: 'en', route_path: '/reviews/game-dup' },
  { language: 'FR', route_path: '/fr/reviews/dup' },
], 'https://nexrivium.com');
assert.deepEqual(alternates.map((a) => a.lang), ['en', 'fr', 'x-default'], 'hreflangAlternates must deduplicate and omit non-indexable secondary locales');
assert.equal(alternates.find((a) => a.lang === 'en').href, 'https://nexrivium.com/reviews/game');
assert.equal(alternates.find((a) => a.lang === 'x-default').href, 'https://nexrivium.com/reviews/game');

const faq = faqPageJsonLd(['Q1?', 'Q2?'], ['A1', 'A2']);
assert.equal(faq['@type'], 'FAQPage');
assert.equal(faq.mainEntity.length, 2);
assert.equal(faqPageJsonLd(['Q'], ['']), null);

// Thai reading time (~6 chars/word) vs CJK (~2 chars/word)
const thaiSample = '<p>' + 'การตั้งค่าเกมคอมพิวเตอร์และตรวจสอบประสิทธิภาพบนระบบปฏิบัติการ'.repeat(80) + '</p>'; // ~4880 Thai chars (~813 words -> 4 min)
assert.equal(estimateReadingMinutes(thaiSample), 4, 'Thai reading time must use ~6 chars/word rather than CJK /2');
const jaSample = '<p>' + 'ゲームのインストール手順とシステム要件を確認します'.repeat(72) + '</p>'; // ~1800 CJK chars (~900 words -> 4 min)
assert.equal(estimateReadingMinutes(jaSample), 4, 'CJK reading time remains ~2 chars/word');

// Cross-category canonical link repair in normalizeArticleHtml
assert.ok(normalizeArticleHtml('<a href="/hardware/best-gaming-mice-2026">mouse guide</a>').includes('href="/guides/best-gaming-mice-2026"'));

// Sitemap must not list noindex /cookies page, non-English-only noindex authors, or redirecting /guides/endfield-pc-installation
const sitemapSrc = fs.readFileSync('src/pages/sitemap.xml.ts', 'utf8');
assert.ok(!sitemapSrc.includes("'cookies'"), 'noindex /cookies page must not be submitted in sitemap.xml');
assert.ok(sitemapSrc.includes("a.language='en'"), 'sitemap.xml must match authors/[slug].astro English-article indexability');
assert.ok(sitemapSrc.includes("r.slug === 'endfield-pc-installation'"), 'sitemap.xml must exclude 302 geo-router /guides/endfield-pc-installation');
assert.ok(sitemapSrc.includes('if (latestByLang.has(locale))'), 'sitemap.xml must not submit empty locale home hubs');
assert.ok(sitemapSrc.includes('INDEXABLE_NON_DEFAULT_LOCALES'), 'sitemap.xml must scope localized entries to indexable tier-1 locales');
assert.ok(sitemapSrc.includes('!isIndexableLocale(r.language)'), 'sitemap.xml must omit non-indexable secondary locale articles');
assert.ok(!sitemapSrc.includes('${site}${locale}/games'), 'sitemap.xml must not submit localized /<locale>/games hubs');

// Filtered homeAlternatesFor for CategoryHub hreflang (9 indexable locales + x-default = 10)
const localesBuild = await build({
  entryPoints: ['src/lib/locales.ts'],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const { homeAlternatesFor, isIndexableLocale } = await import('data:text/javascript;base64,' + Buffer.from(localesBuild.outputFiles[0].text).toString('base64'));
assert.equal(homeAlternatesFor('https://nexrivium.com').length, 10);
assert.equal(isIndexableLocale('en'), true);
assert.equal(isIndexableLocale('fr'), true);
assert.equal(isIndexableLocale('zh-tw'), true);
assert.equal(isIndexableLocale('da'), false);
assert.equal(isIndexableLocale('ar'), false);
const filteredAlts = homeAlternatesFor('https://nexrivium.com', '/reviews', new Set(['en', 'fr', 'ja']));
assert.deepEqual(filteredAlts.map((a) => a.lang), ['en', 'fr', 'ja', 'x-default']);
assert.equal(filteredAlts.find((a) => a.lang === 'fr').href, 'https://nexrivium.com/fr/reviews');
assert.equal(filteredAlts.find((a) => a.lang === 'x-default').href, 'https://nexrivium.com/reviews');
assert.deepEqual(homeAlternatesFor('https://nexrivium.com', '/reviews', new Set()), []);

// Canonical, trailing-slash redirect, lcpPreload, and CategoryHub heading guards
const articlePageSrc = fs.readFileSync('src/pages/[category]/[slug].astro', 'utf8');
assert.ok(articlePageSrc.includes('const canonicalPath = a.route_path || `/${a.catSlug}/${a.slug}`'));
assert.ok(articlePageSrc.includes('Astro.url.pathname !== canonicalPath'));
assert.ok(articlePageSrc.includes('canonical={pageUrl}'));
assert.ok(articlePageSrc.includes('lcpPreload={articleImage?.src || a.cover || undefined}'));
assert.ok(articlePageSrc.includes("tUi('Pros', articleLang)") && articlePageSrc.includes("tUi('Cons', articleLang)"));

const langArticlePageSrc = fs.readFileSync('src/pages/[language]/[category]/[slug].astro', 'utf8');
assert.ok(langArticlePageSrc.includes('article.route_path && Astro.url.pathname !== article.route_path'));

const campaignArticleSrc = fs.readFileSync('src/components/D1CampaignArticle.astro', 'utf8');
assert.ok(campaignArticleSrc.includes('article.canonical || article.route_path'));
assert.ok(campaignArticleSrc.includes('lcpPreload={articleImage?.src || article.cover || undefined}'));

const catHubSrc = fs.readFileSync('src/components/CategoryHubView.astro', 'utf8');
assert.ok(catHubSrc.includes('activeCategoryLanguages(DB, category)'));
assert.ok(articlePageSrc.includes('!activeLangs.has(p0)'), '[category]/[slug].astro must 301-redirect empty localized category hubs to English');
assert.ok(catHubSrc.includes('homeAlternatesFor(site, `/${category}`, activeLangs)'));
assert.ok(catHubSrc.includes('lcpPreload={heroCover || undefined}'));
assert.ok(!catHubSrc.includes('<h4>'), 'CategoryHubView.astro .trending must use h3 instead of skipping h3 to h4');

const gamesHubSrc = fs.readFileSync('src/components/GamesHubView.astro', 'utf8');
assert.ok(gamesHubSrc.includes("noindex={locale !== 'en'}"), 'GamesHubView must noindex non-English /<locale>/games pages');

const footerSrc = fs.readFileSync('src/components/Footer.astro', 'utf8');
assert.ok(footerSrc.includes('href={`/cookies?lang=${activeLocale}`} rel="nofollow"'), 'Footer /cookies?lang link must carry rel="nofollow"');

// /guides/endfield-pc-installation must 301 bots to /en/guides/endfield-pc-installation while keeping 302 for humans
const endfieldRouteBuild = await build({
  entryPoints: ['src/pages/guides/endfield-pc-installation.ts'],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const { GET: endfieldGet } = await import('data:text/javascript;base64,' + Buffer.from(endfieldRouteBuild.outputFiles[0].text).toString('base64'));
const botRes = await endfieldGet({
  url: new URL('https://nexrivium.com/guides/endfield-pc-installation?utm_source=test'),
  request: new Request('https://nexrivium.com/guides/endfield-pc-installation?utm_source=test', {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'cf-ipcountry': 'PL' },
  }),
});
assert.equal(botRes.status, 301);
assert.equal(botRes.headers.get('location'), '/en/guides/endfield-pc-installation?utm_source=test');
const humanRes = await endfieldGet({
  url: new URL('https://nexrivium.com/guides/endfield-pc-installation?utm_source=test'),
  request: new Request('https://nexrivium.com/guides/endfield-pc-installation?utm_source=test', {
    headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0', 'cf-ipcountry': 'PL' },
  }),
});
assert.equal(humanRes.status, 302);
assert.equal(humanRes.headers.get('location'), '/pl/guides/endfield-pc-installation?utm_source=test');

console.log('PASS SEO helpers: ISO dates, deduped hreflang, FAQPage, Thai/CJK reading time, canonical category links, sitemap noindex & redirect guards');
