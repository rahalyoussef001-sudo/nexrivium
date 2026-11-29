import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {build} from 'esbuild';
import {
  activeCategoryLanguages,
  articleAlternates,
  countLocalizedInCategory,
  latest,
  latestLocalizedInCategory,
  listByCategory,
  searchArticles,
  trending,
} from '../src/lib/queries.ts';
const sql=new DatabaseSync(':memory:');
for(const file of ['0000_dry_bill_hollister.sql','0005_editorial_routes.sql'])sql.exec(fs.readFileSync('migrations/'+file,'utf8'));
sql.exec(`INSERT INTO categories(id,slug,name) VALUES(1,'reviews','Reviews');
INSERT INTO games(id,slug,name) VALUES(1,'test-game','Test Game');
INSERT INTO articles(id,category_id,game_id,slug,title,dek,body_md,draft,noindex,language,route_path,translation_group,published_at,views) VALUES
(1,1,1,'game','English source','Quest guide','Quest details',0,0,'en',NULL,NULL,'2026-01-01',10),
(2,1,1,'game--ja','Japanese','Quest guide JA','Quest details',0,0,'ja','/ja/reviews/game','article:1','2026-11-06',25),
(3,1,1,'game--fr','French','Quest guide FR','Quest details',0,0,'fr','/fr/reviews/game','article:1','2026-11-06',15),
(4,1,1,'game--de','Draft German','Quest guide DE','Quest details',1,0,'de','/de/reviews/game','article:1','2026-11-06',5),
(5,1,1,'another','Another English','Quest two','Quest details',0,0,'en',NULL,'','2026-01-02',20),
(6,1,1,'empty-group-two','Empty group two','Quest three','Quest details',0,0,'en',NULL,'','2026-01-03',30),
(7,1,1,'hidden-noindex','Hidden Noindex','Quest hidden','Quest details',0,1,'en',NULL,NULL,'2026-11-07',999),
(8,1,1,'another--ja','Hidden JA Variant','Quest hidden JA','Quest details',0,1,'ja','/ja/reviews/another','article:5','2026-11-08',50);`);
const DB={prepare(query){let args=[];return{bind(...values){args=values;return this},async first(){return sql.prepare(query).get(...args)||null},async all(){return{results:sql.prepare(query).all(...args)}}}}};
const variants=await articleAlternates(DB,'article:1');
assert.deepEqual(variants.map(v=>v.language),['en','fr','ja']);
assert.equal(variants.find(v=>v.language==='en').route_path,'/reviews/game');
assert.equal(await countLocalizedInCategory(DB,'reviews','ja'),3);
const japanese=await latestLocalizedInCategory(DB,'reviews','ja',12);
assert.equal(japanese.length,3);assert.equal(japanese[0].title,'Japanese');
assert.ok(!japanese.some(r=>r.title==='English source'||r.title==='French'||r.title==='Hidden Noindex'||r.title==='Hidden JA Variant'));
assert.ok(japanese.some(r=>r.title==='Another English') && japanese.some(r=>r.title==='Empty group two'),'Empty translation_group strings must stay distinct');
assert.equal(japanese[0].gameName,'Test Game');
assert.equal((await latestLocalizedInCategory(DB,'reviews','ja',1,2))[0].title,'Another English');
assert.equal((await latestLocalizedInCategory(DB,'reviews','de',12)).find(r=>r.slug==='game').title,'English source');
assert.ok(!(await listByCategory(DB,'reviews',20)).some(r=>r.noindex===1||r.slug==='hidden-noindex'||r.slug==='another--ja'));
assert.ok(!(await latest(DB,20)).some(r=>r.slug==='hidden-noindex'||r.slug==='another--ja'));
assert.ok(!(await trending(DB,10,'ja')).some(r=>r.slug==='hidden-noindex'||r.slug==='another--ja'));
assert.ok(!(await trending(DB,10)).some(r=>r.slug==='hidden-noindex'||r.slug==='another--ja'));
const searchFr=await searchArticles(DB,'Quest',20,null,'fr');
assert.equal(searchFr.length,3);
assert.equal(searchFr.find(r=>r.slug.startsWith('game')).title,'French');
assert.ok(!searchFr.some(r=>r.slug==='hidden-noindex'||r.slug==='another--ja'));
const activeLangs=await activeCategoryLanguages(DB,'reviews');
assert.deepEqual([...activeLangs].sort(),['en','fr','ja']);
fs.mkdirSync('scratch/seo-locale-tests',{recursive:true});
await build({entryPoints:['src/lib/regional-editions.ts'],outfile:'scratch/seo-locale-tests/regional.mjs',bundle:true,platform:'node',format:'esm'});
const {regionalArticleRedirect,regionalLabel,visitorLanguage,pageLanguageFromPath,keepRequestedArticleLanguage}=await import('../scratch/seo-locale-tests/regional.mjs');
assert.equal(regionalLabel('All reviews →','en'),'All overviews →');
assert.equal(regionalLabel('All reviews →','fr'),'Tous les aperçus →');
const uiBundle=await build({
  stdin:{contents:"export * from './src/lib/locales.ts';\nexport * from './src/lib/ui-i18n.ts';",resolveDir:process.cwd()},
  bundle:true,platform:'node',format:'esm',write:false,
});
const {SITE_LOCALES,tUi}=await import('data:text/javascript;base64,'+Buffer.from(uiBundle.outputFiles[0].text).toString('base64'));
assert.equal(tUi('All reviews →','en'),'All overviews →');
for(const code of SITE_LOCALES){
  assert.ok(tUi('Pros',code).trim().length>0,`Missing Pros for ${code}`);
  assert.ok(tUi('Cons',code).trim().length>0,`Missing Cons for ${code}`);
  assert.ok(tUi('All reviews →',code).trim().length>0,`Missing All reviews → for ${code}`);
}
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
