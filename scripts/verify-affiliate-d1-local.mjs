import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {parseDocument} from 'htmlparser2';
import {findAll} from 'domutils';
const origin=process.argv[2]||'http://127.0.0.1:4330';
if(!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))throw Error('QA is restricted to local servers');
const manifest=JSON.parse(fs.readFileSync('audits/nexrivium/affiliate-d1-2026-10-28/content-manifest.json','utf8'));
const headers={'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Nexrivium-local-QA','cf-ipcountry':'US'};
const results=[];
for(const article of manifest.articles){
 const r=await fetch(origin+article.path,{headers});const html=await r.text();
 assert.equal(r.status,200,article.path);assert.equal(r.headers.get('cache-control'),'private, no-store');
 assert.equal((html.match(/<h1\b/g)||[]).length,1,'One article heading '+article.path);
 assert.ok(html.includes(`href="https://nexrivium.com${article.path}"`),'Stable canonical '+article.path);
 assert.ok(!html.includes('gtm.js?id='),'Local QA must not load production GTM');
 assert.ok(!html.includes('unavailable in your region'),'No captured regional message');
 assert.ok(html.includes(`data-offer-id="${article.offerId}"`),'Current offer on eligible test country '+article.path);
 for(const a of findAll(e=>e.name==='a'&&e.attribs['data-offer-id'],parseDocument(html).children)){
   const target=new URL(a.attribs.href,origin);
   assert.equal(target.searchParams.get('placement'),a.attribs['data-placement'],'HTML entity rewriting preserves placement '+article.path);
 }
 // Execute the actual emitted initialization and context scripts, including Astro wrappers.
 const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 const c={dataLayer:[],localStorage:{getItem:()=>null,setItem(){}},document:{cookie:''},location:{origin,pathname:article.path},Set,console};c.window=c;
 vm.createContext(c);
 vm.runInContext(scripts.find(s=>s.includes('window.gtag = window.gtag ||')),c);
 vm.runInContext(scripts.find(s=>s.includes('window.nxMeasurement =')),c);
 assert.equal(typeof c.gtag,'function');assert.equal(c.nxMeasurement.enabled,false);
 assert.equal(c.nxMeasurement.context.page_type,'article');
 results.push({path:article.path,status:r.status,offer:article.offerId,h1:1,googleSender:'global',analyticsEnabled:false});
}
const sitemap=await (await fetch(origin+'/sitemap.xml',{headers})).text();
for(const a of manifest.articles)assert.ok(sitemap.includes('https://nexrivium.com'+a.path),'D1 article in sitemap');
const search=await (await fetch(origin+'/api/search?q=Mech%20Arena',{headers})).json();
assert.ok(search.results.some(a=>a.url==='/en/guides/mech-arena-desktop-installation'),'Search links to public D1 route');
const missing=await fetch(origin+'/fr/guides/does-not-exist',{headers});assert.equal(missing.status,404,'Missing D1 content is not published');
for(const path of ['/lp/mech-arena','/lp/nte-reward','/lp/arknights-endfield','/lp/arknights-endfield/v2']){
 const r=await fetch(origin+path+'?utm_source=qa',{headers,redirect:'manual'});
 if(r.status===307||r.status===308){
   const normalized=new URL(r.headers.get('location'),origin);
   assert.equal(normalized.pathname,path+'/','Only native directory normalization is allowed');
   assert.equal((await fetch(normalized,{headers})).status,200,path);
 }else{
   assert.equal(r.status,200,path);assert.equal(r.headers.get('location'),null,'Separate LP page is not redirected to the blog');
 }
}
fs.writeFileSync('audits/nexrivium/affiliate-d1-2026-10-28/http-local-20261029.json',JSON.stringify({checkedAt:new Date().toISOString(),origin,results,search:true,sitemap:true,missingRoute:404,separateLpPages:4},null,2));
console.log(`PASS local HTTP: ${results.length} D1 articles, correct offers, canonical, global sender, analytics isolation, search/sitemap, 404 and 4 separate LP pages`);
