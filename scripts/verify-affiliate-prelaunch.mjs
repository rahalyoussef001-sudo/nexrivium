import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {createRequire} from 'node:module';
const offers=[{id:20246,gameTitle:'Neverness to Everness',geos:['JP','KR','US'],status:'active',trackingLink:'https://afb.nexrivium.com/5J0D/2J2D6/'},{id:20116,gameTitle:'Arknights Endfield',geos:['JP'],status:'active',trackingLink:'https://afb.nexrivium.com/5J0D/2J1A6/'},{id:20109,gameTitle:'Where Winds Meet',geos:['US','JP','DE'],status:'active',trackingLink:'https://afb.nexrivium.com/5J0D/2J1J9/?source=nxrv'}];
const logged=[];
let failuresRemaining = 0;
let writeAttempts = 0;
const db={prepare(sql){return {bind(...args){this.args=args;return this},async first(){return sql.includes('site_settings')?{value:JSON.stringify({offers})}:null},async run(){writeAttempts++;if(failuresRemaining-- > 0)throw Error("simulated write failure");logged.push(this.args);return {success:true,meta:{changes:1}}}}}};
globalThis.__prelaunchEnv={DB:db};
const built=await build({entryPoints:['src/pages/[slug]/play.ts'],bundle:true,write:false,format:'cjs',platform:'node',plugins:[{name:'fixture-env',setup(b){b.onResolve({filter:/^cloudflare:workers$/},()=>({path:'env',namespace:'fixture'}));b.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:'export const env=globalThis.__prelaunchEnv;',loader:'js'}));}}]});
const module={exports:{}};
new Function('module','exports','require',built.outputFiles[0].text)(module,module.exports,createRequire(import.meta.url));
delete globalThis.__prelaunchEnv;
async function call(slug,id,country,consent){const pending=[];const response=await module.exports.GET({params:{slug},request:new Request(`https://nexrivium.com/${slug}/play?offer=${id}&gclid=dummy-test&utm_source=google`,{headers:{'user-agent':'Mozilla/5.0','cf-ipcountry':country,cookie:`rp-consent=${consent}`}}),locals:{cfContext:{waitUntil(p){pending.push(p)}}}});await Promise.all(pending);return response;}
for(const country of ['JP','KR','US'])for(const consent of ['granted','denied']){const r=await call('neverness-to-everness',20246,country,consent);assert.equal(r.status,302);const u=new URL(r.headers.get('location'));assert.equal(u.hostname,'afb.nexrivium.com');assert.equal(u.searchParams.get('source'),'nxrv');assert.equal(u.searchParams.get('sub1'),r.headers.get('X-Nexrivium-Click-Id'));assert.equal(u.searchParams.get('gclid'),'dummy-test');assert.equal(logged.at(-1)[7],'dummy-test');}
assert.equal((await call('neverness-to-everness',20246,'MA','denied')).status,451);
assert.equal((await call('arknights-endfield',20116,'JP','granted')).status,302);
assert.equal((await call('arknights-endfield',20116,'US','granted')).status,451);
for (const consent of ['granted', 'denied']) {
  const response = await call('where-winds-meet', 20109, 'US', consent);
  assert.equal(response.status, 302);
  const target = new URL(response.headers.get('location'));
  assert.equal(target.pathname, '/5J0D/2J1J9/');
  assert.equal(target.searchParams.get('source'), 'nxrv');
  assert.equal(target.searchParams.get('sub1'), logged.at(-1)[0]);
  assert.equal(target.searchParams.get('gclid'), 'dummy-test');
}
assert.equal((await call('where-winds-meet', 20109, 'MA', 'denied')).status, 451);
console.log('PASS: WWM US route records click before redirect, retains sub1/source and respects consent and geography.');
console.log('PASS: local fixtures only; JP/KR/US routing, sub1/source, consent attribution, geo rejection. No provider request or production write.');

// A transient failure retries with the same ID and retains attribution.
failuresRemaining = 1;
let before = writeAttempts;
const recovered = await call('neverness-to-everness',20246,'JP','granted');
assert.equal(recovered.status,302);
assert.equal(writeAttempts-before,2);
assert.equal(new URL(recovered.headers.get('location')).searchParams.get('sub1'),logged.at(-1)[0]);
// Persistent failures must never expose a partner redirect or lose a click silently.
failuresRemaining = 2;
before = writeAttempts;
const unavailable = await call('neverness-to-everness',20246,'JP','granted');
assert.equal(unavailable.status,503);
assert.equal(unavailable.headers.get('location'),null);
assert.equal(unavailable.headers.get('retry-after'),'5');
assert.equal(writeAttempts-before,2);
console.log('PASS: transient persistence retry and persistent-failure redirect prevention.');



