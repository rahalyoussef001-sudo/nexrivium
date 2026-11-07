import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {build} from 'esbuild';
const built=await build({entryPoints:['src/lib/server/response-security.ts'],bundle:true,write:false,format:'cjs',platform:'node'});
const module={exports:{}};
new Function('module','exports',built.outputFiles[0].text)(module,module.exports);
const {secureResponse}=module.exports;
const parse=csp=>new Map(csp.split(';').map(s=>s.trim().split(/\s+/)).filter(v=>v[0]).map(([name,...sources])=>[name,sources]));
const staticPolicy=readFileSync('public/_headers','utf8').match(/^\s*Content-Security-Policy:\s*(.*)$/m)[1];
const dynamic=secureResponse(new Response('ok'),new URL('https://nexrivium.com/ja/guides/endfield-pc-installation')).headers.get('content-security-policy');
const endpoint='https://pagead2.googlesyndication.com';
for(const policy of [staticPolicy,dynamic]){
const dirs=parse(policy);
assert.ok(dirs.get('connect-src').includes(endpoint),'Allow the exact Google-reported measurement origin');
assert.ok(!dirs.get('script-src').includes(endpoint),'Do not grant script execution to the measurement endpoint');
assert.ok(!dirs.get('connect-src').includes('https://*.googlesyndication.com'),'Do not broaden the origin to a wildcard');
assert.deepEqual(dirs.get('object-src'),["'none'"]);
assert.deepEqual(dirs.get('frame-ancestors'),["'self'"]);
assert.ok(!dirs.get('script-src').includes("'unsafe-eval'"));
assert.ok(dirs.get('connect-src').includes('https://*.google-analytics.com'));
}
const specific="default-src 'self'; connect-src 'self'";
const restricted=secureResponse(new Response('ok',{headers:{'Content-Security-Policy':specific}}),new URL('https://nexrivium.com/private')).headers.get('content-security-policy');
assert.ok(restricted.startsWith(specific+','),'Preserve additional route-specific policies');
console.log('PASS: SSR and static CSP allow the exact Ads measurement origin; script permissions and route-specific restrictions are preserved.');
