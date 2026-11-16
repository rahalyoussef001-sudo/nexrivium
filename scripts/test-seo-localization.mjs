import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {build} from 'esbuild';
import {articleAlternates,latestLocalizedInCategory,countLocalizedInCategory} from '../src/lib/queries.ts';
const sql=new DatabaseSync(':memory:');
for(const file of ['0000_dry_bill_hollister.sql','0005_editorial_routes.sql'])sql.exec(fs.readFileSync('migrations/'+file,'utf8'));
sql.exec(`INSERT INTO categories(id,slug,name) VALUES(1,'reviews','Reviews');
INSERT INTO articles(id,category_id,slug,title,draft,noindex,language,route_path,translation_group,published_at) VALUES
(1,1,'game','English source',0,0,'en',NULL,NULL,'2026-01-01'),
(2,1,'game--ja','Japanese',0,0,'ja','/ja/reviews/game','article:1','2026-11-06'),
(3,1,'game--fr','French',0,0,'fr','/fr/reviews/game','article:1','2026-11-06'),
(4,1,'game--de','Draft German',1,0,'de','/de/reviews/game','article:1','2026-11-06'),
(5,1,'another','Another English',0,0,'en',NULL,NULL,'2026-01-02');`);
const DB={prepare(query){let args=[];return{bind(...values){args=values;return this},async first(){return sql.prepare(query).get(...args)||null},async all(){return{results:sql.prepare(query).all(...args)}}}}};
const variants=await articleAlternates(DB,'article:1');
assert.deepEqual(variants.map(v=>v.language),['en','fr','ja']);
assert.equal(variants.find(v=>v.language==='en').route_path,'/reviews/game');
assert.equal(await countLocalizedInCategory(DB,'reviews','ja'),2);
const japanese=await latestLocalizedInCategory(DB,'reviews','ja',12);
assert.equal(japanese.length,2);assert.equal(japanese[0].title,'Japanese');
assert.ok(!japanese.some(r=>r.title==='English source'||r.title==='French'));
assert.equal((await latestLocalizedInCategory(DB,'reviews','ja',1,1))[0].title,'Another English');
assert.equal((await latestLocalizedInCategory(DB,'reviews','de',12)).find(r=>r.slug==='game').title,'English source');
fs.mkdirSync('scratch/seo-locale-tests',{recursive:true});
await build({entryPoints:['src/lib/regional-editions.ts'],outfile:'scratch/seo-locale-tests/regional.mjs',bundle:true,platform:'node',format:'esm'});
const {regionalArticleRedirect,visitorLanguage,pageLanguageFromPath,keepRequestedArticleLanguage}=await import('../scratch/seo-locale-tests/regional.mjs');
assert.equal(visitorLanguage('JP'),'ja');
assert.equal(pageLanguageFromPath('/reviews/game'),'en');
assert.equal(pageLanguageFromPath('/en/guides/raid-shadow-legends-pc'),'en');
assert.equal(pageLanguageFromPath('/fr/reviews/game'),'fr');
assert.equal(keepRequestedArticleLanguage('/reviews/game'),true);
assert.equal(keepRequestedArticleLanguage('/en/guides/raid-shadow-legends-pc'),true);
assert.equal(keepRequestedArticleLanguage('/fr/reviews/game'),true);
const request=(path,agent='Mozilla/5.0')=>new Request('https://nexrivium.com'+path,{headers:{'user-agent':agent}});
assert.equal(await regionalArticleRedirect(request('/reviews/game?ref=kept'),DB,'ja'),null);
assert.equal(await regionalArticleRedirect(request('/en/guides/raid-shadow-legends-pc'),DB,'fr'),null);
assert.equal(await regionalArticleRedirect(request('/fr/reviews/game'),DB,'ja'),null);
assert.equal(await regionalArticleRedirect(request('/ja/reviews/game'),DB,'de'),null);
assert.equal(await regionalArticleRedirect(request('/reviews/game','Googlebot'),DB,'ja'),null);
assert.equal(await regionalArticleRedirect(request('/arknights-endfield/play?offer=20331'),DB,'ja'),null);
console.log('PASS SEO: English source hreflang, one localized card per family, matching pagination/count, no country redirect on chosen/English URLs, bots and offers preserved');
