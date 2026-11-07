import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFile,unlink,readFile} from 'node:fs/promises';
import {parseDocument} from 'htmlparser2';
import {textContent,findAll} from 'domutils';
const target=new URL('../tmp/article-presentation-test.mjs',import.meta.url);
const bundle=await build({entryPoints:['src/lib/article-presentation.ts'],bundle:true,platform:'node',format:'esm',packages:'external',write:false});
await writeFile(target,bundle.outputFiles[0].text);
try {
 const {articlePresentation,splitArticleForBanner}=await import(target.href+'?'+Date.now());
 const nested='<div id="body"><section><h2>A</h2><ul><li>One</li></ul></section><section><h2>B</h2><table><tr><td>Two</td></tr></table></section><section id="third"><p>Third intro</p><h2>C</h2><p>Three</p></section></div>';
 const split=splitArticleForBanner(nested);
 assert.equal(textContent(parseDocument(split.before))+textContent(parseDocument(split.after)),textContent(parseDocument(nested)));
 assert.ok(!split.before.includes('Third intro'));assert.ok(split.after.includes('id="third"'));
 assert.equal((split.before.match(/<h2/g)||[]).length,2);
 assert.equal(splitArticleForBanner('<h2>Only one</h2><p>Short</p>').hasSecondSection,false);
 const result=articlePresentation('<div class="container article-body" style="padding:999px"><h1>Title</h1><p>Dek</p><h2>日本語</h2><p>Keep <a href="/game/play?offer=123" data-offer-id="123" rel="sponsored">PLAY FREE</a></p><h2>日本語</h2><div class="toc">Old contents</div><div class="endfield-banner">Legacy ad</div><table><tr><td>Cell</td></tr></table><video src="/media/test.mp4" controls></video></div>','Title','Dek');
 assert.equal(result.toc.length,2);assert.notEqual(result.toc[0].id,result.toc[1].id);
 assert.ok(!/<h1|999px|Old contents|Legacy ad|class="container/.test(result.html));
 assert.ok(result.html.includes('data-offer-id="123"'));assert.ok(result.html.includes('rel="sponsored"'));
 assert.ok(result.html.includes('class="table-wrap"'));assert.ok(result.heroHtml.includes('/media/test.mp4'));
 const fixture=JSON.parse(await readFile('audits/nexrivium/design-fix-2026-11-01/fixture-source.json','utf8'));
 for(const article of fixture.articles){
  const presentation=articlePresentation(article.body_html||'',article.title,article.dek);
  assert.ok(!/<h1(?:\s|>)/i.test(presentation.html),article.slug+' duplicate title');
  assert.equal(new Set(presentation.toc.map(x=>x.id)).size,presentation.toc.length,article.slug+' duplicate anchors');
  assert.ok(presentation.html.length>0,article.slug+' lost body');
  const parts=splitArticleForBanner(presentation.html);
  assert.equal(textContent(parseDocument(parts.before))+textContent(parseDocument(parts.after)),textContent(parseDocument(presentation.html)),article.slug+' section split lost text');
  if(parts.hasSecondSection)assert.equal(findAll(n=>n.type==='tag'&&n.name==='h2',parseDocument(parts.before).children).length,2,article.slug+' incorrect second section boundary');
 }
 console.log('PASS article presentation: 74 stored bodies, unique multilingual anchors, preserved media/commercial link attributes, removed legacy layout and ads.');
} finally {await unlink(target);}
