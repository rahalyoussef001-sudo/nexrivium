import assert from 'node:assert/strict';
import { readFile, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
import { transform } from '@astrojs/compiler-rs';
import { experimental_AstroContainer } from 'astro/container';
import { reviewRating } from '../src/lib/review-rating.ts';

const article = {catSlug:'reviews', slug:'example-game', gameName:'Example Game', title:'Example review', dek:'Overview', verdict:null, rating:'8', published_at:'2026-11-16', authorName:'Alex Mercer', authorSlug:'alex-mercer', authorRole:'Unverified Expert Title', authorBio:'An unverified personal biography'};
for (const rating of [1, 10, 8.5, '8', ' 8.5 ']) assert.equal(reviewRating({...article, rating}), Number(rating));
for (const rating of [null, undefined, '', ' ', 0, 11, -1, '8/10', NaN, Infinity, true, {}]) assert.equal(reviewRating({...article, rating}), undefined);
assert.equal(reviewRating({...article, catSlug:'guides'}), undefined);
assert.equal(reviewRating({...article, gameName:' '}), undefined);
assert.equal(reviewRating({...article, slug:'review'}), undefined);

// Render the actual Astro template. Offer slots are stubbed; the editorial body,
// rating helper and all rendering conditions are real.
const filename = path.resolve('src/components/ArticleShell.astro');
const compiled = await transform(await readFile(filename, 'utf8'), {filename, internalURL:'astro/compiler-runtime', resultScopedSlot:true, resolvePath:specifier=>specifier});
const bundle = await build({stdin:{contents:compiled.code, resolveDir:path.dirname(filename), loader:'ts'}, bundle:true, platform:'node', format:'esm', packages:'external', write:false,
  plugins:[{name:'offer-stub', setup(build) {
    build.onResolve({filter:/OfferSurface\.astro$/}, () => ({path:'offer', namespace:'stub'}));
    build.onLoad({filter:/.*/, namespace:'stub'}, () => ({contents:'import {createComponent} from "astro/runtime/server/index.js"; export default createComponent(() => "");', loader:'js', resolveDir:process.cwd()}));
  }}]});
const target = new URL('../tmp/review-rating-render.mjs', import.meta.url);
await writeFile(target, bundle.outputFiles[0].text);
try {
  const {default:ArticleShell} = await import(target.href+'?'+Date.now());
  const container = await experimental_AstroContainer.create();
  const render = rating => container.renderToString(ArticleShell, {request:new Request('https://nexrivium.com/reviews/example-game'), props:{article:{...article, rating}, html:'<p>Review body.</p>', toc:[]}});
  const rendered=await render('8');
  assert.match(rendered,/Editorial pseudonym/);
  assert.doesNotMatch(rendered,/Unverified Expert Title|An unverified personal biography/);
  assert.match(rendered, /8 \/ 10/, 'Review rating stays visible without a separate verdict');
  assert.doesNotMatch(await render('11'), /11 \/ 10/, 'Invalid ratings are not displayed');
} finally { await unlink(target); }

// Render ArticleCard.astro and verify reviewRating gating.
const cardFilename = path.resolve('src/components/ArticleCard.astro');
const compiledCard = await transform(await readFile(cardFilename, 'utf8'), {filename:cardFilename, internalURL:'astro/compiler-runtime', resultScopedSlot:true, resolvePath:specifier=>specifier});
const cardBundle = await build({stdin:{contents:compiledCard.code, resolveDir:path.dirname(cardFilename), loader:'ts'}, bundle:true, platform:'node', format:'esm', packages:'external', write:false});
const cardTarget = new URL('../tmp/review-rating-card.mjs', import.meta.url);
await writeFile(cardTarget, cardBundle.outputFiles[0].text);
try {
  const {default:ArticleCard} = await import(cardTarget.href+'?'+Date.now());
  const container = await experimental_AstroContainer.create();
  const renderCard = (overrides = {}) => container.renderToString(ArticleCard, {request:new Request('https://nexrivium.com/reviews'), props:{art:{...article, ...overrides}, locale:'en'}});
  assert.match(await renderCard({rating:'8.5'}), /8\.5\/10/);
  const invalidCard = await renderCard({rating:'11'});
  assert.doesNotMatch(invalidCard, /11\/10/);
  assert.match(invalidCard, /Guide and overview/);
  assert.match(await renderCard({gameName:' '}), /Guide and overview/);
} finally { await unlink(cardTarget); }

// Render D1CampaignArticle.astro JSON-LD and verify Review schema + sameAs gating.
const campaignFilename = path.resolve('src/components/D1CampaignArticle.astro');
const compiledCampaign = await transform(await readFile(campaignFilename, 'utf8'), {filename:campaignFilename, internalURL:'astro/compiler-runtime', resultScopedSlot:true, resolvePath:specifier=>specifier});
const campaignBundle = await build({
  stdin:{contents:compiledCampaign.code, resolveDir:path.dirname(campaignFilename), loader:'ts'},
  bundle:true, platform:'node', format:'esm', packages:'external', write:false,
  plugins:[{name:'campaign-stubs', setup(b) {
    b.onResolve({filter:/^(cloudflare:workers|.*\/layouts\/BaseLayout\.astro|.*OfferSurface\.astro|.*ArticleShell\.astro|.*\/lib\/queries|.*\/lib\/offer-geo|.*\/lib\/localized-editorial-links)$/}, (args) => ({path:args.path, namespace:'campaign-stub'}));
    b.onLoad({filter:/.*/, namespace:'campaign-stub'}, (args) => {
      if (args.path === 'cloudflare:workers') return {contents:'export const env = { DB: {} };', loader:'js', resolveDir:process.cwd()};
      if (args.path.endsWith('BaseLayout.astro')) return {contents:'import {createComponent, renderSlot} from "astro/runtime/server/index.js"; export default createComponent((result, _props, slots) => renderSlot(result, slots.jsonld));', loader:'js', resolveDir:process.cwd()};
      if (args.path.endsWith('.astro')) return {contents:'import {createComponent} from "astro/runtime/server/index.js"; export default createComponent(() => "");', loader:'js', resolveDir:process.cwd()};
      if (args.path.endsWith('queries')) return {contents:'export const articleAlternates = async () => []; export const relatedArticles = async () => [];', loader:'js', resolveDir:process.cwd()};
      if (args.path.endsWith('offer-geo')) return {contents:'export const loadAfboosterOffers = async () => []; export const selectOffer = () => undefined; export const offerGameSlug = () => "";', loader:'js', resolveDir:process.cwd()};
      return {contents:'export const localizeEditorialLinks = async (_db, html) => html;', loader:'js', resolveDir:process.cwd()};
    });
  }}],
});
const campaignTarget = new URL('../tmp/review-rating-campaign.mjs', import.meta.url);
await writeFile(campaignTarget, campaignBundle.outputFiles[0].text);
try {
  const {default:D1CampaignArticle} = await import(campaignTarget.href+'?'+Date.now());
  const container = await experimental_AstroContainer.create();
  const renderCampaign = (overrides = {}) => container.renderToString(D1CampaignArticle, {
    request:new Request('https://nexrivium.com/en/reviews/example-game'),
    props:{article:{id:1, catSlug:'reviews', catName:'Reviews', slug:'example-game--en', route_path:'/en/reviews/example-game', language:'en', gameName:'Example Game', title:'Example review', dek:'Overview', body_html:'<p>Body.</p>', rating:'9.2', published_at:'2026-11-16', authorName:'Alex Mercer', authorSlug:'alex-mercer', authorTwitter:'@elena_pc', ...overrides}},
  });
  const parseGraph = (html) => JSON.parse(html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1])['@graph'][0];
  const pseudoReview = parseGraph(await renderCampaign());
  assert.equal(pseudoReview['@type'], 'Review');
  assert.equal(pseudoReview.reviewRating.ratingValue, '9.2');
  assert.equal(pseudoReview.itemReviewed.name, 'Example Game');
  assert.equal('sameAs' in pseudoReview.author, false);

  const personalReview = parseGraph(await renderCampaign({authorName:'Elena Smith', authorSlug:'elena-smith', authorTwitter:'@elena_pc'}));
  assert.deepEqual(personalReview.author.sameAs, ['https://twitter.com/elena_pc']);

  const invalidReview = parseGraph(await renderCampaign({rating:'11'}));
  assert.equal(invalidReview['@type'], 'Article');
  assert.equal('reviewRating' in invalidReview, false);
} finally { await unlink(campaignTarget); }

// Verify mcp-handler rating normalization, schema example, and HTML-aware reading time.
const mcpBundle = await build({entryPoints:['src/lib/mcp-handler.ts'], bundle:true, platform:'node', format:'esm', packages:'external', write:false});
const mcpTarget = new URL('../tmp/review-rating-mcp.mjs', import.meta.url);
await writeFile(mcpTarget, mcpBundle.outputFiles[0].text);
try {
  const {MCP_TOOLS, executeMcpTool} = await import(mcpTarget.href+'?'+Date.now());
  const createTool = MCP_TOOLS.find(t => t.name === 'create_article');
  assert.doesNotMatch(createTool.inputSchema.properties.rating.description, /9\.2\/10/);
  const boundCalls = [];
  const mockDb = {
    prepare(sql) {
      return {
        bind(...values) {
          boundCalls.push({sql, values});
          return this;
        },
        async first() { return {id:1}; },
        async run() { return {meta:{last_row_id:42}}; },
      };
    },
  };
  const cjkMarkdown = '## 見出し\n\n' + '日本語の文章テストです。'.repeat(100);
  const created = await executeMcpTool('create_article', {
    title:'CJK test', slug:'cjk-test', category_slug:'reviews', body_md:cjkMarkdown, rating:' 9.2/10 ',
  }, {DB:mockDb}, {permissions:'all'});
  assert.ok(created.article.reading_time >= 2, 'estimateReadingMinutes must count CJK characters rather than naive whitespace split');
  const insertCall = boundCalls.find(c => c.sql.includes('INSERT INTO articles'));
  assert.equal(insertCall.values[11], '9.2');

  boundCalls.length = 0;
  await executeMcpTool('update_article', {id:42, body_md:cjkMarkdown, rating:'8.7/10'}, {DB:mockDb}, {permissions:'all'});
  const updateCall = boundCalls.find(c => c.sql.includes('UPDATE articles'));
  assert.ok(updateCall.values.includes('8.7'));
  assert.ok(updateCall.values.includes(created.article.reading_time));
} finally { await unlink(mcpTarget); }

console.log('PASS review rating: numeric bounds, ArticleCard, D1CampaignArticle JSON-LD, mcp-handler normalization and Astro rendering');
