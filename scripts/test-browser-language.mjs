import assert from 'node:assert/strict';
import {build} from 'esbuild';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';
const bundle=await build({entryPoints:['src/lib/visitor-language.ts'],bundle:true,platform:'node',format:'cjs',write:false});
const scope={module:{exports:{}}};vm.runInNewContext(bundle.outputFiles[0].text,scope);
const {visitorLanguage}=scope.module.exports;
assert.equal(visitorLanguage('US','fr-FR,fr;q=0.9,en;q=0.7'),'en','Country takes priority over browser');
assert.equal(visitorLanguage('JP','de-DE;q=0.7,en;q=0.9'),'ja');
assert.equal(visitorLanguage('FR','pl-PL,fr;q=0.5'),'fr');
assert.equal(visitorLanguage('US','zh-TW,en;q=0.8'),'en');
for(const country of ['TW','HK','MO'])assert.equal(visitorLanguage(country,'en'),'zh-tw');
for(const country of ['BE','CA','MA','SN'])assert.equal(visitorLanguage(country,'en'),'fr');
assert.equal(visitorLanguage('DE','fr'),'de');
assert.equal(visitorLanguage('KR','ja'),'ko');
assert.equal(visitorLanguage('JP',''),'ja');
assert.equal(visitorLanguage('XX',''),'en');
console.log('PASS country editions, French-speaking countries, traditional Chinese, English default; browser ignored.');
const queryBundle=await build({entryPoints:['src/lib/queries.ts'],bundle:true,platform:'node',format:'cjs',write:false});
const queryScope={module:{exports:{}}};vm.runInNewContext(queryBundle.outputFiles[0].text,queryScope);
const db=new DatabaseSync('scratch/design-fix-local-state-20261101/v3/d1/miniflare-D1DatabaseObject/69c55a02ceb35d15802b071e075f585f1e9954e3cf4efcaaf1dbef3f86fab9e9.sqlite',{readOnly:true});
const DB={prepare(sql){let values=[];return {bind(...args){values=args;return this},async all(){return {results:db.prepare(sql).all(...values)}}}}};
for(const language of ['fr','en','ja']){
 const cards=await queryScope.module.exports.latestLocalizedInCategory(DB,'guides',language,8);
 assert.ok(cards.length>0&&cards.length<=8);
 const groups=new Set();
 for(const card of cards){
  const {translation_group:group}=db.prepare('SELECT translation_group FROM articles WHERE id=?').get(card.id);
  if(group){assert.ok(!groups.has(group),'Repeated translated card');groups.add(group);const preferred=db.prepare('SELECT id FROM articles WHERE translation_group=? AND language=? AND draft=0').get(group,language);if(preferred)assert.equal(card.id,preferred.id);else {const english=db.prepare("SELECT id FROM articles WHERE translation_group=? AND language='en' AND draft=0").get(group);if(english)assert.equal(card.id,english.id);}}
 }
}
db.close();console.log('PASS one homepage card per translation family, browser-language preference, English fallback.');
