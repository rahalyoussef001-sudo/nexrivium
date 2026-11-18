import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {CATEGORIES} from '../src/lib/queries.ts';

const compiled=await build({entryPoints:['src/lib/regional-editions.ts'],bundle:true,platform:'node',format:'esm',write:false});
const {pageLanguageFromPath,keepRequestedArticleLanguage,regionalArticleRedirect}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].text).toString('base64'));

// All 25 prefixes in the 2026-11-16 sitemap, plus previously supported zh-cn
// and syntactically valid future locales. This is a regression fixture, not
// a production whitelist: Astro/D1, not this test list, determines existence.
const languages=['ar','cs','da','de','en','es','fi','fr','id','it','ja','ko','ms','nb','nl','pl','pt','ro','ru','sv','th','tr','uk','vi','zh-tw','zh-cn','fil','zh-hant-tw','zz'];
const countries=['MA','FR','US','JP','XX'];
const agents=['Mozilla/5.0','Googlebot','Google-InspectionTool'];
const db={prepare(){throw Error('Country selection must not query or redirect article routes');}};
let checks=0;
for(const language of languages)for(const category of CATEGORIES)for(const country of countries)for(const agent of agents)for(const suffix of ['', '/']){
  const path=`/${language}/${category}/example${suffix}`;
  assert.equal(pageLanguageFromPath(path),language);
  assert.equal(keepRequestedArticleLanguage(path),true);
  const request=new Request('https://nexrivium.com'+path+'?ref=kept&utm_source=test',{headers:{'cf-ipcountry':country,'user-agent':agent}});
  const before=request.url;
  assert.equal(await regionalArticleRedirect(request,db,'fr'),null);
  assert.equal(request.url,before,'Query and chosen path are unchanged');
  checks++;
}
for(const path of ['/reviews/example','/guides/example/']){
  assert.equal(pageLanguageFromPath(path),'en');
  assert.equal(keepRequestedArticleLanguage(path),true);
}
for(const path of ['/api/admin','/admin','/assets/logo.png','/xx/not-an-article/example','/xxxx/guides/example','/fr/guides/a/extra','/fr/guides/']){
  assert.equal(pageLanguageFromPath(path),'en');
  assert.equal(keepRequestedArticleLanguage(path),false);
}

// Exercise the real middleware with a next handler representing the route's
// authoritative result. JSON avoids mocking HTMLRewriter or offer rendering:
// this suite verifies routing/status, not the HTML UI or database contents.
const middleware=await build({entryPoints:['src/middleware.ts'],bundle:true,platform:'node',format:'esm',write:false,plugins:[{
  name:'routing-fixtures',setup(builder){
    builder.onResolve({filter:/^astro:middleware$/},()=>({path:'middleware',namespace:'routing-fixture'}));
    builder.onResolve({filter:/^cloudflare:workers$/},()=>({path:'workers',namespace:'routing-fixture'}));
    builder.onLoad({filter:/.*/,namespace:'routing-fixture'},({path})=>({contents:path==='middleware'?'export const defineMiddleware = handler => handler;':'export const env = { DB: { prepare() { throw Error("Unexpected regional query"); } } };',loader:'js'}));
  },
}]});
const {onRequest}=await import('data:text/javascript;base64,'+Buffer.from(middleware.outputFiles[0].text).toString('base64'));
let middlewareChecks=0;
for(const country of countries)for(const agent of agents)for(const method of ['GET','HEAD'])for(const [path,status] of [
  ['/cs/guides/endfield-logistique',200],
  ['/ar/reviews/example',200],
  ['/zh-hant-tw/guides/example/',200],
  ['/zz/guides/not-published',404],
  ['/reviews/not-published',404],
]){
  const url=new URL('https://nexrivium.com'+path+'?ref=kept');
  const request=new Request(url,{method,headers:{'cf-ipcountry':country,'user-agent':agent}});
  let reached=false;
  const response=await onRequest({url,request},async()=>{reached=true;return new Response(method==='HEAD'?null:JSON.stringify({path:url.pathname}),{status,headers:{'content-type':'application/json'}});});
  assert.equal(reached,true,'The route handler must determine existence');
  assert.equal(response.status,status,'Existing routes and 404s retain their route result');
  assert.equal(response.headers.get('location'),null);
  assert.equal(request.url,url.href);
  middlewareChecks++;
}
console.log(`PASS localized routing: ${checks} locale/category/country/UA/query cases and ${middlewareChecks} real middleware GET/HEAD/404 cases`);
