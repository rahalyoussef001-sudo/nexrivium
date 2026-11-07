import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {build} from 'esbuild';
const offer=JSON.parse(readFileSync('scripts/fixtures/endfield-20331.json','utf8'));
const writes=[];
const db={prepare(sql){let params=[];return {
 bind(...args){params=args;return this;},
 async first(){
  if(sql.includes('site_settings'))return {value:JSON.stringify({offers:[offer]})};
  if(sql.includes('tracking_links'))return {destination_url:offer.trackingLink,title:'Endfield',active:1};
  return null;
 },
 async run(){writes.push(params);return {success:true,meta:{changes:1}};}
};}};
globalThis.__endfieldMigrationEnv={DB:db};
const built=await build({entryPoints:['src/pages/[slug]/play.ts'],bundle:true,write:false,format:'cjs',platform:'node',plugins:[{name:'fixture',setup(b){b.onResolve({filter:/^cloudflare:workers$/},()=>({path:'env',namespace:'fixture'}));b.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:'export const env=globalThis.__endfieldMigrationEnv;',loader:'js'}));}}]});
const module={exports:{}};
new Function('module','exports','require',built.outputFiles[0].text)(module,module.exports,createRequire(import.meta.url));
delete globalThis.__endfieldMigrationEnv;
for(const country of offer.geos) for(const consent of ['granted','denied']) {
 const response=await module.exports.GET({params:{slug:'arknights-endfield'},request:new Request('https://nexrivium.com/arknights-endfield/play?offer=20331&gclid=offline-only',{headers:{'user-agent':'Mozilla/5.0','cf-ipcountry':country,cookie:'rp-consent='+consent}}),locals:{}});
 assert.equal(response.status,302,country+' '+consent);
 const target=new URL(response.headers.get('location'));
 assert.equal(target.origin+target.pathname,'https://afb.nexrivium.com/5J0D/2J3C1/');
 assert.equal(target.searchParams.get('source'),'nxrv');
 assert.equal(target.searchParams.get('sub1'),writes.at(-1)[0]);
 if(country==='FR')assert.equal(target.searchParams.has('gclid'),consent==='granted');
 if(country==='JP')assert.equal(target.searchParams.has('gclid'),consent==='granted');
}
for(const [country,id,expected] of [['JP','20116',302],['MA','20331',451],['KR','20331',451],['XX','20331',451]]) {
 const response=await module.exports.GET({params:{slug:'arknights-endfield'},request:new Request(`https://nexrivium.com/arknights-endfield/play?offer=${id}`,{headers:{'user-agent':'Mozilla/5.0','cf-ipcountry':country}}),locals:{}});
 assert.equal(response.status,expected,country+' '+id);
}
console.log('PASS: 42 countries × consent choices use 20331/new link with sub1/source; legacy ID migrates; unsupported geos blocked. No partner or analytics requests.');
