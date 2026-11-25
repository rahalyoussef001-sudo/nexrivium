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
  async run(){writes++;const exists=rows.has(values[0]);if(!exists)rows.set(values[0],{created_at:values.at(-1),gclid:values[7]});return {success:true,meta:{changes:exists?0:1}};},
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
assert.equal((await request('Mozilla/5.0',{},'HEAD')).status,204);assert.equal(writes,0);assert.equal(reads,0);
const id='nx_c_mg000000_0123456789';
const winUa='Mozilla/5.0 (Windows NT 10.0; Win64; x64)';
const response=await request(winUa,{'cookie':'rp-consent=granted'},'GET','?nx_click_id='+id+'&gclid=offline-test');
assert.equal(response.status,302);const target=new URL(response.headers.get('Location'));assert.equal(target.searchParams.get('sub1'),id);assert.equal(target.searchParams.get('source'),'nxrv');assert.equal(target.searchParams.get('gclid'),'offline-test');assert.equal(rows.get(id).gclid,'offline-test');assert.equal(target.searchParams.has('nx_click_id'),false);
rows.get(id).created_at='2000-01-01T00:00:00.000Z';assert.equal((await request(winUa,{},'GET','?nx_click_id='+id)).status,409);
for (const country of ['US', 'JP', 'FR', 'DE']) for (const consent of ['granted', 'denied', '']) {
 const r=await request(winUa,{'cf-ipcountry':country,cookie:consent ? 'rp-consent='+consent : ''},'GET','?gclid=offline-test&gbraid=braid-test&wbraid=web-test');
 assert.equal(r.status,302,'Consent must never block navigation');
 const target=new URL(r.headers.get('Location'));
 const attributed=consent==='granted'||(!['FR','DE'].includes(country)&&!consent);
 for(const key of ['gclid','gbraid','wbraid']) assert.equal(target.searchParams.has(key),attributed,country+' '+consent+' '+key);
 assert.match(target.searchParams.get('sub1'),/^nx_c_/);
}
console.log('PASS: automation, HEAD and prefetch do not read/write DB or redirect; shared ID reaches sub1; consent respected; reused ID rejected. No network.');

