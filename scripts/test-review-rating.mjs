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
console.log('PASS review rating: numeric bounds and actual Astro rendering without a verdict');
