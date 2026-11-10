import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import * as queries from '../src/lib/queries.ts';
import { editorialRoute } from '../src/lib/editorial-route.ts';
import { suggestedOfferLanguages } from '../src/lib/offer-languages.ts';
import {parseDocument} from 'htmlparser2';
import {findAll} from 'domutils';
assert.equal(typeof queries.getArticleByRoute,'function','Localized publication must be read from D1');
const sql=new DatabaseSync(':memory:');
sql.exec(fs.readFileSync('migrations/0000_dry_bill_hollister.sql','utf8'));
sql.exec(fs.readFileSync('migrations/0005_editorial_routes.sql','utf8'));
sql.exec("INSERT INTO categories(id,slug,name) VALUES(1,'guides','Guides'); INSERT INTO articles(id,category_id,slug,title,body_html,draft,language,route_path,translation_group) VALUES(1,1,'guide--en','English','<p>Content</p>',0,'en','/en/guides/guide','guide'),(2,1,'guide--fr','Français','<p>Contenu</p>',0,'fr','/fr/guides/guide','guide'),(3,1,'guide--de','Draft','<p>Draft</p>',1,'de','/de/guides/guide','guide');");
const DB={prepare(query){let args=[];return {bind(...values){args=values;return this},async first(){return sql.prepare(query).get(...args)||null},async all(){return {results:sql.prepare(query).all(...args)}}}}};
assert.equal((await queries.getArticleByRoute(DB,'/fr/guides/guide')).title,'Français');
assert.equal(await queries.getArticleByRoute(DB,'/de/guides/guide'),null,'Draft route must not publish');
assert.equal(await queries.getArticleByRoute(DB,'/fr/guides/missing'),null,'No hardcoded fallback');
const alternates=await queries.articleAlternates(DB,'guide');
assert.deepEqual(alternates.map(x=>x.language).sort(),['en','fr']);
const cards=await queries.listByCategory(DB,'guides');
assert.ok(cards.every(c=>c.url===c.route_path),'Listings preserve public localized URL');
assert.equal(cards.length,2,'Draft excluded from blog');
assert.throws(()=>sql.exec("INSERT INTO articles(category_id,slug,title,route_path) VALUES(1,'duplicate','duplicate','/fr/guides/guide')"),/UNIQUE/);
const seed=fs.readFileSync('audits/nexrivium/affiliate-d1-2026-10-28/import-articles.sql','utf8');
sql.exec(seed);
const count=sql.prepare('SELECT COUNT(*) n FROM articles').get().n;
sql.exec(seed);
assert.equal(sql.prepare('SELECT COUNT(*) n FROM articles').get().n,count,'Re-running import never duplicates or overwrites articles');
assert.equal(sql.prepare("SELECT COUNT(*) n FROM articles WHERE translation_group LIKE 'campaign:%'").get().n,15);
for(const row of sql.prepare("SELECT route_path,body_html FROM articles WHERE translation_group LIKE 'campaign:%'").all()){
 const elements=findAll(e=>e.type==='tag',parseDocument(row.body_html).children);
 assert.ok(!elements.some(e=>(e.attribs.class||'').split(/\s+/).includes('game-footer-banner')),'Captured dynamic footer must not become an unclosable overlay '+row.route_path);
 for(const e of elements.filter(e=>e.name==='a'&&/guide_sidebar_|guide_leaderboard|genshin_sidebar/.test(e.attribs['data-placement']||'')))assert.ok(e.attribs.href.includes('/play?offer='),'Ad placement must use first-party tracked offer '+row.route_path);
}
sql.exec("UPDATE articles SET title='Owner edit' WHERE route_path='/en/guides/endfield-pc-installation'");
sql.exec(seed);
assert.equal((await queries.getArticleByRoute(DB,'/en/guides/endfield-pc-installation')).title,'Owner edit','Import preserves editorial changes');
sql.exec(fs.readFileSync('migrations/0006_translation_jobs.sql','utf8'));
sql.exec(fs.readFileSync('audits/nexrivium/affiliate-d1-2026-10-28/translation-queue.sql','utf8'));
assert.ok(sql.prepare('SELECT COUNT(*) n FROM article_translation_jobs').get().n>0);
sql.exec("UPDATE articles SET body_html='<p>Updated source</p>' WHERE route_path='/en/guides/endfield-pc-installation'");
assert.ok(sql.prepare("SELECT COUNT(*) n FROM article_translation_jobs WHERE status='stale'").get().n>0,'Source edits invalidate queued translations');
assert.equal(editorialRoute('zh-TW','guides','sample'),'/zh-tw/guides/sample');
assert.throws(()=>editorialRoute('fr','guides','sample','https://attacker.invalid/sample'),/must match/);
assert.throws(()=>editorialRoute('fr','guides','../sample'),/Invalid/);
assert.deepEqual(suggestedOfferLanguages('CH'),['de','fr','it']);
assert.deepEqual(suggestedOfferLanguages('WW'),[],'Worldwide requires an explicit policy, not all languages guessed');
sql.exec("INSERT INTO articles(id,category_id,slug,title,body_html,draft,noindex,language,route_path,published_at) VALUES(9001,1,'related-en','English related','<p>EN</p>',0,0,'en','/en/guides/related-en','2026-11-09'),(9002,1,'related-ko','한국어 related','<p>KO</p>',0,0,'ko','/ko/guides/related-ko','2026-11-10'),(9003,1,'current-en','Current English','<p>Current</p>',0,0,'en','/en/guides/current-en','2026-11-08'),(9004,1,'related-fr','Français related','<p>FR</p>',0,0,'fr','/fr/guides/related-fr','2026-11-11'),(9005,1,'current-fr','Article français','<p>FR</p>',0,0,'fr','/fr/guides/current-fr','2026-11-07'),(9006,1,'related-ja','日本語 related','<p>JA</p>',0,0,'ja','/ja/guides/related-ja','2026-11-12'),(9007,1,'current-ja','日本語本文','<p>JA</p>',0,0,'ja','/ja/guides/current-ja','2026-11-06'),(9008,1,'current-ko','한국어 본문','<p>KO</p>',0,0,'ko','/ko/guides/current-ko','2026-11-05');");
for (const [id, lang, mustInclude, mustExclude] of [
  [9003,'en','related-en',['related-ko','related-fr','related-ja']],
  [9005,'fr','related-fr',['related-en','related-ko','related-ja']],
  [9007,'ja','related-ja',['related-en','related-ko','related-fr']],
  [9008,'ko','related-ko',['related-en','related-fr','related-ja']],
]) {
  const related=await queries.relatedArticles(DB,id,null,5,null,lang);
  assert.ok(related.every(r=>r.language===lang),`${lang} Read next must stay in ${lang}`);
  assert.ok(related.some(r=>r.slug===mustInclude),`${lang} Read next should include ${mustInclude}`);
  for (const slug of mustExclude) assert.ok(!related.some(r=>r.slug===slug),`${lang} Read next must exclude ${slug}`);
}
console.log('PASS D1 editorial: localized content, publication status, alternates, cards, unique URLs, related language');
