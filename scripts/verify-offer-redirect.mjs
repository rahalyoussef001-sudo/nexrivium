import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const rows=new Map();let writes=0,reads=0;
const db={prepare(sql){reads++;let values=[];return {
  bind(...args){values=args;return this;},
  async first(){
    if(sql.includes('site_settings'))return {value:JSON.stringify({offers:[{offerId:20246,status:'active',geos:['US','JP','FR','DE'],trackingLink:'https://afb.nexrivium.com/5J0D/2J2B7/'}]})};
    if(sql.includes('tracking_links'))return {destination_url:'https://afb.nexrivium.com/5J0D/2J2B7/',title:'NTE',active:1};
    if(sql.includes('click_logs'))return rows.get(values[0])||null;
    throw Error(sql);
  },
  async run(){writes++;const exists=rows.has(values[0]);if(!exists)rows.set(values[0],{created_at:values.at(-1),gclid:values[7],ga_client_id:values[14],ga_session_id:values[15],consent_granted:values[16]});return {success:true,meta:{changes:exists?0:1}};},
};}};
const result=await build({entryPoints:['src/pages/[slug]/play.ts'],bundle:true,write:false,format:'cjs',platform:'node',plugins:[{name:'mock',setup(b){b.onResolve({filter:/^cloudflare:workers$/},()=>({path:'env',namespace:'mock'}));b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:'export const env=globalThis.__redirectTestEnv;',loader:'js'}));}}]});
globalThis.__redirectTestEnv={DB:db};const module={exports:{}};new Function('module','exports','require',result.outputFiles[0].text)(module,module.exports,require);delete globalThis.__redirectTestEnv;
const GET=module.exports.GET;
async function request(ua,extra={},method='GET',query=''){
 return GET({params:{slug:'nte'},request:new Request('https://nexrivium.com/nte/play'+query,{method,headers:{'user-agent':ua,'cf-ipcountry':'US',...extra}}),locals:{cfContext:{waitUntil(){}}}});
}
for(const ua of ['secret-scanner/1.0','PetalBot','meta-externalagent/1.1','meta-externalfetcher/1.0','ClaudeBot','curl/8.0']){
 const r=await request(ua);assert.equal(r.status,204);assert.equal(r.headers.get('Location'),null);
}
for(const header of ['purpose','sec-purpose','x-purpose'])assert.equal((await request('Mozilla/5.0',{[header]:'prefetch'})).status,204);
assert.equal((await request('Mozilla/5.0',{},'HEAD')).status,204);
// Spoofed Chrome scraper on Cloudflare edge (cf-ray) following SSR /play?placement=banner_B3&ref_page=/fi without JS/navigation headers -> 204 before DB
const edgeScraperRes = await request('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/154.0.0.0', {'cf-ray':'9000000000000000-MRS'}, 'GET', '?offer=20246&placement=banner_B3&ref_page=%2Ffi');
assert.equal(edgeScraperRes.status, 204);
// Headless / tls-client scraper sending Sec-Fetch-Mode: navigate + Sec-Fetch-User: ?1 without same-origin or nx_click_id -> 204 before DB
const headlessDirectScraper = await request('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/154.0.0.0', {'cf-ray':'9000000000000009-MRS','sec-fetch-mode':'navigate','sec-fetch-site':'none','sec-fetch-user':'?1'}, 'GET', '?offer=20246&placement=banner_footer&ref_page=%2Fru%2Freviews%2Fnte');
assert.equal(headlessDirectScraper.status, 204);
// Same-origin navigation without JS nx_click_id -> 200 noindex 1-click interstitial (0 DB writes, 0 automatic 302 to AFBooster)
const edgeNoJsHuman = await request('Mozilla/5.0 (Windows NT 10.0; Win64; x64)',{'cf-ray':'9000000000000002-MRS','sec-fetch-mode':'navigate','sec-fetch-site':'same-origin','referer':'https://nexrivium.com/reviews/nte'},'GET','?offer=20246&placement=banner_B3');
assert.equal(edgeNoJsHuman.status, 200);
const edgeNoJsHtml = await edgeNoJsHuman.text();
assert.match(edgeNoJsHtml, /nx_click_id=nx_c_/);
assert.ok(edgeNoJsHtml.includes('Continue to the game partner page.'));
assert.ok(edgeNoJsHtml.includes('PLAY FREE &#8599;'));
assert.equal(writes,0);assert.equal(reads,0);
// P2-4: Paid social/native click params (fbclid, mgdid) pass through on navigate, but still return 204 without sec-fetch-mode=navigate
for (const param of ['fbclid=fb-test', 'mgdid=mg-test']) {
  const navPaid = await request('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', {'cf-ray':'9000000000000003-MRS','sec-fetch-mode':'navigate','sec-fetch-site':'none'}, 'GET', `?offer=20246&${param}`);
  assert.equal(navPaid.status, 302, `${param} with navigate should redirect`);
  const scraperPaid = await request('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', {'cf-ray':'9000000000000004-MRS'}, 'GET', `?offer=20246&${param}`);
  assert.equal(scraperPaid.status, 204, `${param} without navigate stays blocked`);
}
const id='nx_c_mg000000_0123456789';
const winUa='Mozilla/5.0 (Windows NT 10.0; Win64; x64)';
const response=await request(winUa,{'cf-ray':'9000000000000001-MRS','cookie':'rp-consent=granted; _ga=GA1.1.123456789.1732550000; _ga_NY73X4NS13=GS2.1.s1732550111$o1$g1'},'GET','?nx_click_id='+id+'&gclid=offline-test');
assert.equal(response.status,302);const target=new URL(response.headers.get('Location'));assert.equal(target.searchParams.get('sub1'),id);assert.equal(target.searchParams.get('source'),'nxrv');assert.equal(target.searchParams.get('gclid'),'offline-test');assert.equal(rows.get(id).gclid,'offline-test');assert.equal(rows.get(id).ga_client_id,'123456789.1732550000');assert.equal(rows.get(id).ga_session_id,'1732550111');assert.equal(rows.get(id).consent_granted,1);assert.equal(target.searchParams.has('nx_click_id'),false);
rows.get(id).created_at='2000-01-01T00:00:00.000Z';assert.equal((await request(winUa,{},'GET','?nx_click_id='+id)).status,409);
for (const country of ['US', 'JP', 'FR', 'DE']) for (const consent of ['granted', 'denied', '']) {
 const r=await request(winUa,{'cf-ipcountry':country,cookie:consent ? 'rp-consent='+consent : ''},'GET','?gclid=offline-test&gbraid=braid-test&wbraid=web-test');
 assert.equal(r.status,302,'Consent must never block navigation');
 const target=new URL(r.headers.get('Location'));
 const attributed=consent==='granted'||(!['FR','DE'].includes(country)&&!consent);
 for(const key of ['gclid','gbraid','wbraid']) assert.equal(target.searchParams.has(key),attributed,country+' '+consent+' '+key);
 const sub1=target.searchParams.get('sub1');
 assert.match(sub1,/^nx_c_/);
 assert.equal(rows.get(sub1).consent_granted,attributed?1:0,`${country} ${consent} consent_granted`);
}
// P2-6 & 0009: Fallback when ga_session_id, consent_granted, or SQLite "has no column" error is thrown on 19-column INSERT
for (const [colName, colErrMsg] of [
  ['ga_session_id', 'no such column: ga_session_id'],
  ['ga_session_id', 'table click_logs has no column named ga_session_id'],
  ['consent_granted', 'no such column: consent_granted'],
  ['consent_granted', 'table click_logs has no column named consent_granted'],
]) {
  let fallbackUsed = false;
  const legacyDb = {
    prepare(sql) {
      let values = [];
      return {
        bind(...args) { values = args; return this; },
        async first() {
          if (sql.includes('site_settings')) return { value: JSON.stringify({ offers: [{ offerId: 20246, status: 'active', geos: ['US'], trackingLink: 'https://afb.nexrivium.com/5J0D/2J2B7/' }] }) };
          if (sql.includes('tracking_links')) return { destination_url: 'https://afb.nexrivium.com/5J0D/2J2B7/', title: 'NTE', active: 1 };
          if (sql.includes('click_logs')) return null;
          throw Error(sql);
        },
        async run() {
          if (sql.includes(colName)) throw new Error(colErrMsg);
          fallbackUsed = true;
          return { success: true, meta: { changes: 1 } };
        },
      };
    },
  };
  globalThis.__redirectTestEnv = { DB: legacyDb };
  const legacyMod = { exports: {} };
  new Function('module', 'exports', 'require', result.outputFiles[0].text)(legacyMod, legacyMod.exports, require);
  delete globalThis.__redirectTestEnv;
  const legacyRes = await legacyMod.exports.GET({
    params: { slug: 'nte' },
    request: new Request('https://nexrivium.com/nte/play?offer=20246', { headers: { 'user-agent': winUa, 'cf-ipcountry': 'US' } }),
    locals: { cfContext: { waitUntil() {} } },
  });
  assert.equal(legacyRes.status, 302, `Legacy fallback must succeed on "${colErrMsg}"`);
  assert.equal(fallbackUsed, true);
}
console.log('PASS: automation, HEAD and prefetch do not read/write DB or redirect; shared ID reaches sub1; consent respected; reused ID rejected. No network.');

