import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { parseDocument } from 'htmlparser2';
import { findAll } from 'domutils';
import { build } from 'esbuild';

const target=new URL('../tmp/localized-editorial-links-test.mjs',import.meta.url);
const bundled=await build({entryPoints:['src/lib/localized-editorial-links.ts'],bundle:true,platform:'node',format:'esm',packages:'external',write:false});
fs.writeFileSync(target,bundled.outputFiles[0].text);
const {localizeEditorialLinks}=await import(target.href+'?'+Date.now());
try {

const sql = new DatabaseSync(':memory:');
sql.exec(fs.readFileSync('migrations/0000_dry_bill_hollister.sql','utf8'));
sql.exec(fs.readFileSync('migrations/0005_editorial_routes.sql','utf8'));
sql.exec("INSERT INTO categories(id,slug,name) VALUES(1,'guides','Guides'),(2,'reviews','Reviews');");
const insert = sql.prepare('INSERT INTO articles(id,category_id,slug,title,body_html,draft,noindex,language,route_path,translation_group) VALUES(?,?,?,?,?,?,?,?,?,?)');
const add=(id,route,language,group,{draft=0,noindex=0,category=1,body='<h2 id="install">Install</h2>'}={})=>insert.run(id,category,'article-'+id,'Article '+id,body,draft,noindex,language,route,group);
add(1,'/guides/source','en','source');add(2,'/fr/guides/traduction','fr','source');
add(3,'/en/guides/windows','en','windows');add(4,'/ko/guides/windows','ko','windows');
add(5,'/guides/draft','en','draft');add(6,'/fr/guides/draft','fr','draft',{draft:1});
add(7,'/guides/noindex','en','noindex');add(8,'/fr/guides/noindex','fr','noindex',{noindex:1});
add(9,'/guides/no-family','en',null);add(10,'/fr/guides/no-family','fr',null);
add(11,'/guides/fallback-family','en',null);add(12,'/fr/guides/fallback-family','fr','article:11');
add(13,'/guides/ambiguous','en','ambiguous');add(14,'/fr/guides/ambiguous-a','fr','ambiguous');add(15,'/fr/guides/ambiguous-b','fr','ambiguous');
add(16,'/guides/category','en','category');add(17,'/fr/reviews/category','fr','category',{category:2});
add(18,'/guides/incorrect-route','en','incorrect-route');add(19,'/de/guides/incorrect-route','fr','incorrect-route');
add(20,'/guides/removed-fragment','en','removed-fragment');
add(21,'/fr/guides/removed-fragment','fr','removed-fragment',{body:'<h1 id="install">Captured title</h1><p>Target body</p>'});
add(22,'/guides/obsolete-fragment','en','obsolete-fragment');
add(23,'/fr/guides/obsolete-fragment','fr','obsolete-fragment',{body:'<div class="toc" id="install">Legacy contents</div><p>Target body</p>'});
add(24,'/guides/generated-fragment','en','generated-fragment');
add(25,'/fr/guides/generated-fragment','fr','generated-fragment',{body:'<h2>Installation</h2><p>Target body</p>'});
add(26,'/guides/title-fragment','en','title-fragment');
add(27,'/fr/guides/title-fragment','fr','title-fragment',{body:'<p id="install">Article 27</p><p>Target body</p>'});
add(28,'/guides/hero-fragment','en','hero-fragment');
add(29,'/fr/guides/hero-fragment','fr','hero-fragment',{body:'<video id="install" src="/media/example.mp4" controls></video><p>Target body</p>'});
let queries=0, maximumParameters=0;
const DB={prepare(query){let args=[];return {bind(...values){args=values;maximumParameters=Math.max(maximumParameters,args.length);return this},async all(){queries++;return {results:sql.prepare(query).all(...args)}}}}};
const hrefs=html=>Object.fromEntries(findAll(n=>n.type==='tag'&&n.name==='a',parseDocument(html).children).map(n=>[n.attribs.id,n.attribs.href]));
const source=`<p>
 <a id="localized" href="/guides/source?ref=article&amp;part=1#install" title="Read" rel="noopener" data-extra="keep">Guide</a>
 <a id="relative" href="../../guides/source">Guide</a>
 <a id="absolute" href="https://nexrivium.com/guides/source/">Guide</a>
 <a id="missing-fragment" href="/guides/source#different-heading">Guide</a>
 <a id="same-language" href="/fr/guides/traduction">Guide</a>
 <a id="external" href="https://example.com/guides/source">External</a>
 <a id="lookalike" href="https://nexrivium.com.example.com/guides/source">External</a>
 <a id="offer" href="/game/play?offer=123" data-offer-id="123">PLAY FREE</a>
 <a id="commercial" href="/guides/source" rel="sponsored">Partner</a>
 <a id="stated" href="/guides/source" hreflang="en">Guide</a>
 <a id="named" href="/guides/source">Guide (English)</a>
 <a id="hash" href="#install">Section</a>
 <a id="draft" href="/guides/draft">Draft</a>
 <a id="noindex" href="/guides/noindex">Noindex</a>
 <a id="unrelated" href="/guides/no-family">Unrelated</a>
 <a id="fallback" href="/guides/fallback-family">Family fallback</a>
 <a id="ambiguous" href="/guides/ambiguous">Ambiguous</a>
 <a id="category" href="/guides/category">Other category</a>
 <a id="incorrect-route" href="/guides/incorrect-route">Incorrect metadata</a>
</p><nav><a id="nav" href="/guides/source">Nav</a></nav><aside><a id="aside" href="/guides/source">Aside</a></aside><div class="game-footer-banner"><a id="banner" href="/guides/source">Banner</a></div>`;
const localized=await localizeEditorialLinks(DB,source,'fr','/fr/guides/current');
const links=hrefs(localized),original=hrefs(source);
assert.equal(links.localized,'/fr/guides/traduction?ref=article&part=1#install');
assert.equal(links.relative,'/fr/guides/traduction');
assert.equal(links.absolute,'https://nexrivium.com/fr/guides/traduction');
assert.equal(links.fallback,'/fr/guides/fallback-family');
for(const id of ['missing-fragment','same-language','external','lookalike','offer','commercial','stated','named','hash','draft','noindex','unrelated','ambiguous','category','incorrect-route','nav','aside','banner']) assert.equal(links[id],original[id],id+' is preserved');
const anchor=findAll(n=>n.type==='tag'&&n.attribs.id==='localized',parseDocument(localized).children)[0];
assert.equal(anchor.attribs.title,'Read');assert.equal(anchor.attribs.rel,'noopener');assert.equal(anchor.attribs['data-extra'],'keep');
assert.equal(queries,1,'All unique targets share one SQL query');
assert.equal(await localizeEditorialLinks(DB,'<p>No links</p>','fr','/fr/guides/current'),'<p>No links</p>');
assert.equal(queries,1,'No query when no eligible reference');
assert.equal(await localizeEditorialLinks(undefined,source,'fr','/fr/guides/current'),source);
assert.equal(await localizeEditorialLinks({prepare(){throw Error('DB unavailable')}},source,'fr','/fr/guides/current'),source,'Optional lookup fails safely');
const korean=await localizeEditorialLinks(DB,'<a id="normal" href="/en/guides/windows">설치 가이드</a><a id="named" href="/en/guides/windows">설치 가이드(영어)</a>','ko','/ko/guides/current');
assert.equal(hrefs(korean).normal,'/ko/guides/windows');assert.equal(hrefs(korean).named,'/en/guides/windows');
const fragments=hrefs(await localizeEditorialLinks(DB,
 '<a id="removed" href="/guides/removed-fragment#install">Title</a><a id="obsolete" href="/guides/obsolete-fragment#install">Contents</a><a id="generated" href="/guides/generated-fragment#installation">Installation</a><a id="title" href="/guides/title-fragment#install">Title paragraph</a><a id="hero" href="/guides/hero-fragment#install">Video</a>',
 'fr','/fr/guides/current'));
assert.equal(fragments.removed,'/guides/removed-fragment#install','Removed captured H1 cannot authorize a localized fragment');
assert.equal(fragments.obsolete,'/guides/obsolete-fragment#install','Obsolete presentation blocks cannot authorize a localized fragment');
assert.equal(fragments.generated,'/fr/guides/generated-fragment#installation','Actual generated heading IDs are valid localized fragments');
assert.equal(fragments.title,'/guides/title-fragment#install','Captured title paragraph removed by target presentation cannot authorize a fragment');
assert.equal(fragments.hero,'/fr/guides/hero-fragment#install','Extracted hero HTML remains a valid fragment target');

// More than one D1 parameter batch, repeated references, and altered slugs.
let bulk='';for(let i=0;i<105;i++){add(1000+i*2,'/guides/bulk-'+i,'en','bulk:'+i);add(1001+i*2,'/fr/guides/local-'+i,'fr','bulk:'+i);bulk+=`<a id="bulk-${i}" href="/guides/bulk-${i}">Link</a>`;}
const before=queries;const bulkResult=hrefs(await localizeEditorialLinks(DB,bulk+bulk,'fr','/fr/guides/current'));
assert.equal(queries-before,2,'105 distinct references use two batched lookups, not N+1');
assert.ok(maximumParameters<=81,'D1 binding limit respected');
for(let i=0;i<105;i++)assert.equal(bulkResult['bulk-'+i],'/fr/guides/local-'+i);
console.log('PASS localized editorial links: exact families, published/indexable targets, safe skips, fragments/tracking and bounded D1 batches');
} finally {fs.unlinkSync(target);}
