import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import { build } from 'esbuild';
import * as geo from '../src/lib/offer-geo.ts';
import * as policy from '../src/lib/consent-policy.ts';
import * as automated from '../src/lib/automated-visitor.ts';
import { attributionConsent, advertisingConsent } from '../src/lib/consent-policy.ts';
for(const region of ['FR','GB','XX','US'])for(const choice of ['', 'granted','denied']){
 const cookie=choice?`rp-consent=${choice}`:'';
 assert.equal(attributionConsent(region,cookie),choice==='granted'||region==='US'&&!choice);
 assert.equal(advertisingConsent(cookie),choice==='granted');
}
const play=fs.readFileSync('src/pages/[slug]/play.ts','utf8');
const offers=[{id:20237,status:'active',geos:['US','FR'],trackingLink:'https://afb.nexrivium.com/fixture-mac'},{id:20246,status:'active',geos:['US','FR'],trackingLink:'https://afb.nexrivium.com/fixture-win'}];
const logs=[];
const DB={prepare(sql){let args=[];return {bind(...a){args=a;return this},async first(){if(sql.includes('afbooster_gaming_offers'))return {value:JSON.stringify({offers})};if(sql.includes('tracking_links'))return null;return null},async run(){if(sql.includes('INTO click_logs'))logs.push(args);return {success:true,meta:{changes:1}}}}}};
const exports={};
const js=ts.transpileModule(play,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
new Function('require','exports',js)(name=>{
 if(name==='cloudflare:workers')return {env:{DB,IP_HASH_SECRET:'local-test'}};
 if(name.endsWith('/offer-geo'))return geo;
 if(name.endsWith('/consent-policy'))return policy;
 if(name.endsWith('/automated-visitor'))return automated;
 throw Error('Unexpected dependency '+name);
},exports);
for(const cookie of ['', 'rp-consent=granted','rp-consent=denied']){
 const request=new Request('https://nexrivium.com/star-trek-fleet-command/play?offer=20237&geo=US&gclid=local-test&placement=article_cta',{headers:{'user-agent':'Mozilla/5.0 Windows NT 10.0','cf-ipcountry':'FR',cookie,referer:'https://nexrivium.com/en/guides/star-trek-fleet-command-desktop-installation'}});
 const response=await exports.GET({params:{slug:'star-trek-fleet-command'},request,locals:{}});
 assert.equal(response.status,302,'Consent never prevents eligible navigation');
 const destination=new URL(response.headers.get('location'));
 assert.equal(destination.searchParams.has('gclid'),cookie==='rp-consent=granted');
 assert.ok(destination.searchParams.get('sub1'),'Partner correlation ID preserved without advertising IDs');
}
const blocked=await exports.GET({params:{slug:'star-trek-fleet-command'},request:new Request('https://nexrivium.com/star-trek-fleet-command/play?offer=20237&geo=US',{headers:{'user-agent':'Mozilla/5.0 Windows NT 10.0','cf-ipcountry':'BR'}}),locals:{}});
assert.equal(blocked.status,451,'Query country cannot override an ineligible actual country');
const macWin=await exports.GET({params:{slug:'nte'},request:new Request('https://nexrivium.com/nte/play?offer=20246',{headers:{'user-agent':'Mozilla/5.0 Macintosh Intel Mac OS X','cf-ipcountry':'US'}}),locals:{}});
assert.equal(macWin.status,422,'Mac cannot use Windows-only affiliate offer');
const middleware=fs.readFileSync('src/middleware.ts','utf8');
offers.push({id:20331,status:'active',geos:['US'],trackingLink:'https://afb.nexrivium.com/fixture-endfield-direct'}, {id:20333,status:'active',geos:['US','BR'],trackingLink:'https://afb.nexrivium.com/fixture-endfield-steam'});
for (const id of ['20116','20331','20333']) {
 const response=await exports.GET({params:{slug:'arknights-endfield'},request:new Request(`https://nexrivium.com/arknights-endfield/play?offer=${id}`,{headers:{'user-agent':'Mozilla/5.0 Windows NT 10.0','cf-ipcountry':'US'}}),locals:{}});
 assert.equal(response.status,302);
 assert.equal(new URL(response.headers.get('location')).pathname,'/fixture-endfield-direct','All Endfield links use the direct Windows offer');
}
const endfieldBlocked=await exports.GET({params:{slug:'arknights-endfield'},request:new Request('https://nexrivium.com/arknights-endfield/play?offer=20333',{headers:{'user-agent':'Mozilla/5.0 Windows NT 10.0','cf-ipcountry':'BR'}}),locals:{}});
assert.equal(endfieldBlocked.status,451,'Steam cannot bypass direct-offer country eligibility');
assert.ok(middleware.includes("'private, no-store'"),'Regionalized HTML is not shared across countries');

// Exercise the actual middleware cache branches. HTMLRewriter is an identity
// stub: these cases test response headers/body preservation, not HTML rewriting.
const previousHTMLRewriter = globalThis.HTMLRewriter;
try {
 globalThis.HTMLRewriter = class {
  on() { return this; }
  transform(response) { return response; }
 };
 const compiled = await build({
  entryPoints: ['src/middleware.ts'], bundle: true, format: 'esm', platform: 'node', write: false,
  plugins: [{name: 'middleware-cache-test', setup(builder) {
   builder.onResolve({filter: /^astro:middleware$/}, () => ({path: 'middleware', namespace: 'cache-test'}));
   builder.onResolve({filter: /^cloudflare:workers$/}, () => ({path: 'workers', namespace: 'cache-test'}));
   builder.onLoad({filter: /.*/, namespace: 'cache-test'}, ({path}) => ({
    contents: path === 'middleware' ? 'export const defineMiddleware = handler => handler;' : 'export const env = {};',
    loader: 'js',
   }));
  }}],
 });
 const {onRequest} = await import('data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].text).toString('base64'));
 let cacheChecks = 0;
 for (const country of ['US', 'FR']) {
  for (const path of ['/about', '/authors', '/authors/test', '/editorial-policy', '/review-methodology', '/legal-notice', '/privacy', '/cookies', '/games', '/reviews/test']) {
   const url = new URL(path, 'https://nexrivium.com');
   const request = new Request(url, {headers: {'user-agent': 'Mozilla/5.0', 'cf-ipcountry': country}});
   const body = `<html><body data-country="${country}">Trust page</body></html>`;
   const response = await onRequest({url, request}, async () => new Response(body, {
    headers: {'content-type': 'text/html', 'cache-control': 'public, s-maxage=300'},
   }));
   assert.equal(response.headers.get('cache-control'), 'private, no-store', `${country} ${path} cannot share country-specific consent`);
   assert.equal(response.status, 200);
   assert.equal(await response.text(), body);
   cacheChecks++;
  }
 }
 for (const [path, contentType] of [['/assets/test.css', 'text/css'], ['/api/test', 'application/json']]) {
  const url = new URL(path, 'https://nexrivium.com');
  const request = new Request(url, {headers: {'user-agent': 'Mozilla/5.0'}});
  const response = await onRequest({url, request}, async () => new Response('{}', {
   headers: {'content-type': contentType, 'cache-control': 'public, max-age=3600'},
  }));
  assert.equal(response.headers.get('cache-control'), 'public, max-age=3600', `${path} retains its own cache policy`);
  cacheChecks++;
 }
 assert.equal(cacheChecks, 22);
} finally {
 if (previousHTMLRewriter === undefined) delete globalThis.HTMLRewriter;
 else globalThis.HTMLRewriter = previousHTMLRewriter;
}
console.log('PASS routing: regional consent matrix, trusted country, and 22 runtime HTML/API/asset cache cases');
