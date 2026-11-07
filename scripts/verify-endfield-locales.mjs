import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {build} from 'esbuild';
async function bundled(path) {
 const result=await build({entryPoints:[path],bundle:true,format:'esm',platform:'node',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
}
const {endfieldGuides,endfieldAlternates,endfieldGuidePath,endfieldVisitorLanguage}=await bundled('src/lib/endfield-guides.ts');
const {GET}=await bundled('src/pages/guides/endfield-pc-installation.ts');
const keys=Object.keys(endfieldGuides.en).sort();
for(const [lang,copy] of Object.entries(endfieldGuides)) {
 assert.deepEqual(Object.keys(copy).sort(),keys,'Complete translated sections for '+lang);
 assert.equal(copy.steps.length,5);assert.equal(copy.questions.length,copy.answers.length);
 assert.equal(copy.rows.length,6);assert.equal(copy.columns.length,3);
 for(const value of Object.values(copy).flat()) assert.ok(typeof value==='string'&&value.trim());
 assert.ok(copy.steps.join(' ').includes('GRYPHLINK'));
 for(const number of ['16','50','40']) assert.ok(copy.storageNote.includes(number));
 assert.ok(!/140|free pulls|gwarant|garantit/i.test(copy.intro));
 assert.ok(readFileSync(`src/pages/${lang.toLowerCase()}/guides/endfield-pc-installation.astro`,'utf8').includes(`language="${lang}"`));
}
assert.equal(endfieldAlternates.length,6);
for(const [country,header,expected] of [['PL','en','pl'],['IT','en','it'],['TW','en','zh-TW'],['HK','en','zh-TW'],['MO','en','zh-TW'],['JP','en','ja'],['US','pl;q=0.2,en;q=0.9','en'],['CA','it;q=0.8,en;q=0.5','it'],['US','zh-Hant;q=0.9,en;q=0.2','zh-TW'],['US','zh-CN,en;q=0.8','en'],['MA','fr','en'],['US','pl;q=0,it;q=bad,en;q=0.5','en']]) {
 assert.equal(endfieldVisitorLanguage(country,header),expected);
 const url=new URL('https://nexrivium.com/guides/endfield-pc-installation?gclid=offline-test&utm_campaign=endfield');
 const response=GET({request:new Request(url,{headers:{'cf-ipcountry':country,'accept-language':header}}),url});
 assert.equal(response.status,302);assert.equal(response.headers.get('Cache-Control'),'private, no-store');
 assert.equal(response.headers.get('Location'),endfieldGuidePath(expected)+url.search);
}
const component=readFileSync('src/components/EndfieldInstallGuide.astro','utf8');
assert.ok(component.includes("isOfferAvailable(offer,country)"));
assert.equal((component.match(/offerId="20331"/g)||[]).length,3);
assert.ok(component.includes('preload="none"'));assert.ok(component.includes('autoplay={taiwan}'));
writeFileSync('scratch/endfield-guide-copy.json',JSON.stringify(endfieldGuides,null,2));
console.log('PASS: complete locale dictionaries, requirements, language routing, campaign query preservation, alternates and gated offer 20331. No network.');
