import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import vm from 'node:vm';
import ts from 'typescript';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);
async function load(file, env) {
  const result = await build({entryPoints:[file], bundle:true, write:false, format:'cjs', platform:'node',
    plugins:[{name:'test-cloudflare', setup(b) {
      b.onResolve({filter:/^cloudflare:workers$/}, () => ({path:'env',namespace:'test'}));
      b.onLoad({filter:/.*/,namespace:'test'}, () => ({contents:'export const env = globalThis.__auditTestEnv;',loader:'js'}));
    }}]});
  const exports = {};
  const module = {exports};
  globalThis.__auditTestEnv = env;
  new Function('exports', 'module', 'require', result.outputFiles[0].text)(exports, module, require);
  delete globalThis.__auditTestEnv;
  return module.exports;
}

const {sanitizeEditorialHtml, normalizeArticleHtml} = await load('src/lib/util.ts');
for (const input of [
  '<a href="jav&#x61;script:alert(1)">click</a>',
  '<a href="java&#10;script:alert(1)">click</a>',
  '<img src="x" onerror="alert(1)">',
  '<svg><a xlink:href="javascript:alert(1)">x</a></svg>',
  '<a href="data:text/html,<script>alert(1)</script>">x</a>',
]) {
  const output = sanitizeEditorialHtml(input);
  assert.ok(!/javascript:|onerror=|xlink:href|<svg|data:text\/html/i.test(output), output);
}
assert.equal(sanitizeEditorialHtml('<script>alert(1)</script><p>Safe</p>'), '<p>Safe</p>');
assert.ok(normalizeArticleHtml('<pre><code>&lt;p onclick="alert(1)"&gt;text&lt;/p&gt;</code></pre>').includes('text'));
assert.ok(!normalizeArticleHtml('<pre><code>&lt;p onclick="alert(1)"&gt;text&lt;/p&gt;</code></pre>').includes('onclick='));
const editorial = sanitizeEditorialHtml('<h2 id="guide">Guide</h2><table><tr><th colspan="2">PC</th></tr></table><img src="/media/cover.webp" alt="Game"><video controls src="/media/demo.mp4"></video><a href="/nte/play" data-offer-id="20246" rel="sponsored">Play</a>');
for (const fragment of ['id="guide"','colspan="2"','src="/media/cover.webp"','src="/media/demo.mp4"','data-offer-id="20246"','rel="sponsored"']) assert.ok(editorial.includes(fragment), fragment);

const {secureResponse} = await load('src/lib/server/response-security.ts');
for (const path of ['/', '/api/admin/auth', '/api/mcp', '/api/postback/afbooster']) {
  const response = secureResponse(new Response('ok',{headers:{'Content-Type':'text/html'}}),new URL('https://nexrivium.com'+path));
  assert.equal(response.headers.get('X-Content-Type-Options'),'nosniff');
  assert.equal(response.headers.get('X-Frame-Options'),'SAMEORIGIN');
  assert.ok(response.headers.get('Content-Security-Policy').includes("object-src 'none'"));
  if (path !== '/') assert.equal(response.headers.get('Cache-Control'),'private, no-store');
  assert.equal(await response.text(),'ok');
}
const redirect = secureResponse(Response.redirect('https://nexrivium.com/admin.html',301),new URL('https://nexrivium.com/admin'));
const noncePolicy = secureResponse(new Response('<html/>'),new URL('https://nexrivium.com/'),'0123456789abcdef0123456789abcdef').headers.get('Content-Security-Policy');
const scriptsPolicy = noncePolicy.split(';').find(part=>part.trim().startsWith('script-src '));
assert.ok(scriptsPolicy.includes("'nonce-0123456789abcdef0123456789abcdef'"));
assert.ok(!scriptsPolicy.includes('unsafe-inline'));
assert.equal(redirect.status,301);
assert.equal(redirect.headers.get('Location'),'https://nexrivium.com/admin.html');
const svgPolicy = "default-src 'none'; style-src 'unsafe-inline'";
const svgResponse = secureResponse(new Response('<svg/>', {headers: {
  'Content-Type':'image/svg+xml', 'Content-Security-Policy':svgPolicy, 'X-Frame-Options':'DENY'
}}), new URL('https://nexrivium.com/media/test.svg'));
assert.equal(svgResponse.headers.get('X-Frame-Options'),'DENY');
assert.ok(svgResponse.headers.get('Content-Security-Policy').startsWith(svgPolicy + ','));

// Exercise the actual search renderer: hostile metadata must remain DOM data.
const searchSource = readFileSync('src/components/SearchModal.astro','utf8');
const searchFunctions = searchSource.slice(searchSource.indexOf('    function renderResults()'), searchSource.lastIndexOf('  })();'));
function element(tag) {
  return {tag, children:[], appendChild(child){this.children.push(child)}, append(...children){this.children.push(...children)},
    replaceChildren(...children){this.children=children},
    set innerHTML(_value){throw new Error('Search must not parse metadata as HTML')}};
}
const searchResults=element('results');
const hostileText='<img src=x onerror=alert(1)>';
const searchContext={URL, document:{createElement:element,createDocumentFragment:()=>element('fragment')},
  window:{location:{origin:'https://nexrivium.com'}}, resultsContainer:searchResults,
  selectedIndex:0,currentCategory:'all',noResults:{},queryDisplay:{},input:{value:'test'},
  currentResults:[{slug:'bad" onclick="alert(1)',catSlug:'guides',catName:hostileText,title:hostileText,
    dek:hostileText,reading_time:hostileText,cover:'javascript:alert(1)'}]};
vm.createContext(searchContext);
vm.runInContext(searchFunctions+'; renderResults();',searchContext);
const searchLink=searchResults.children[0].children[0];
const expectedSearchFallback=searchSource.includes("'/media/brand/logo.png'")?'/media/brand/logo.png':'/assets/logo.png';
assert.equal(searchLink.children[0].src,expectedSearchFallback);
assert.equal(searchLink.href,'/guides/'+encodeURIComponent(searchContext.currentResults[0].slug));
assert.equal(searchLink.children[1].children[0].children[0].textContent,hostileText);
assert.equal(searchLink.children[1].children[1].textContent,hostileText);
assert.equal(searchLink.children[1].children[2].textContent,hostileText);
assert.equal(vm.runInContext("safeCoverUrl('https://user:pass@example.com/a.png')",searchContext),expectedSearchFallback);
assert.equal(vm.runInContext("safeCoverUrl('/media/cover.webp')",searchContext),'https://nexrivium.com/media/cover.webp');

// Exercise the actual admin render function with hostile partner fields.
const context = {URL};
vm.createContext(context);
vm.runInContext(readFileSync('public/admin-security.js','utf8'),context);
const {safeUrl,escapeHtml} = context.nxAdminSecurity;
assert.equal(safeUrl('javascript:alert(1)'), '');
assert.equal(safeUrl('data:text/html,test'), '');
assert.equal(safeUrl('https://user:pass@example.com'), '');
assert.equal(safeUrl('/nte/play'), 'https://nexrivium.com/nte/play');
assert.equal(escapeHtml('"<img onerror=x>'), '&quot;&lt;img onerror=x&gt;');
const adminSource = readFileSync('public/admin.js','utf8');
const ast = ts.createSourceFile('admin.js',adminSource,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
let render;
function visit(n) { if (ts.isFunctionDeclaration(n) && n.name?.text==='renderOffersTable') render=n.getText(ast); ts.forEachChild(n,visit); }
visit(ast);
const rows=[];
Object.assign(context,{
  escapeHtml, offersTableBody:{innerHTML:'',appendChild:r=>rows.push(r),querySelectorAll:()=>[]},
  safeGetJSON:()=>[{id:'1" onclick="alert(1)',name:'<img src=x onerror=alert(1)>',gameTitle:'<svg onload=alert(1)>',trackingLink:'javascript:alert(1)',img:'javascript:alert(1)',geos:['<svg onload=x>'],currency:'USD',payout:1}],
  defaultOffers:[], filterOfferGeo:null,filterOfferStatus:null,afboosterStatsPill:null,
  document:{getElementById:()=>null,createElement:()=>({})},
});
vm.runInContext(render+'; renderOffersTable();',context);
assert.equal(rows.length,1);
assert.ok(rows[0].innerHTML.includes('&lt;img'));
assert.ok(!rows[0].innerHTML.includes('<svg'));
assert.ok(!rows[0].innerHTML.includes('href="javascript:'));
assert.ok(!rows[0].innerHTML.includes('" onclick="'));
const adminHtml = readFileSync('public/admin.html','utf8');
assert.ok(adminHtml.includes('/admin-security.js'), 'admin.html must load admin-security.js');
assert.ok(!adminHtml.includes('src="admin.js"'), 'V5 admin.html must not load legacy V4 admin.js');
const inlineScripts = [...adminHtml.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(s => s.includes('function renderCapiLogs'));
assert.equal(inlineScripts.length, 1, 'admin.html inline script containing renderCapiLogs must exist');
const adminHtmlAst = ts.createSourceFile('admin-inline.js', inlineScripts[0], ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
let renderCapiFn = '';
function visitInline(n) { if (ts.isFunctionDeclaration(n) && n.name?.text === 'renderCapiLogs') renderCapiFn = n.getText(adminHtmlAst); ts.forEachChild(n, visitInline); }
visitInline(adminHtmlAst);
assert.ok(renderCapiFn, 'renderCapiLogs function must be extractable');
const capiConvsTbody = { innerHTML: '' }, capiClicksTbody = { innerHTML: '' };
const capiCtx = vm.createContext({
  window: { nxAdminSecurity: { escapeHtml } },
  escHtml: escapeHtml,
  document: { getElementById: id => id === 'capi-convs-tbody' ? capiConvsTbody : id === 'capi-clicks-tbody' ? capiClicksTbody : null },
});
vm.runInContext(renderCapiFn + '; renderCapiLogs([{created_at:"2026-12-01T00:00:00Z",click_id:"<img src=x onerror=alert(1)>",offer_name:"<svg onload=alert(1)>",payout:10,currency:"<b>USD</b>",country:"<script>x</script>",status:"<img src=y>"}],[{created_at:"2026-12-01T00:00:00Z",link_slug:"<svg onload=1>",country:"<img onerror=2>",placement:"<script>alert(1)</script>",converted:0}]);', capiCtx);
assert.ok(capiConvsTbody.innerHTML.includes('&lt;svg onload=alert(1)&gt;') && !capiConvsTbody.innerHTML.includes('<script>') && !capiConvsTbody.innerHTML.includes('<img '), 'renderCapiLogs must escape conversion fields');
assert.ok(capiClicksTbody.innerHTML.includes('&lt;script&gt;alert(1)&lt;/script&gt;') && !capiClicksTbody.innerHTML.includes('<script>') && !capiClicksTbody.innerHTML.includes('<svg'), 'renderCapiLogs must escape click fields');

// Real SQLite implements a small D1 adapter: test aggregation and batch rollback.
const sqlite=new DatabaseSync(':memory:');
sqlite.exec(`CREATE TABLE click_logs(click_id TEXT PRIMARY KEY, link_slug TEXT, country TEXT, source_page TEXT, placement TEXT, converted INTEGER DEFAULT 0);
CREATE TABLE conversions(click_id TEXT, offer_id TEXT, transaction_id TEXT UNIQUE, payout TEXT, currency TEXT, status TEXT, country TEXT, raw_payload TEXT, created_at TEXT);
INSERT INTO click_logs(click_id,link_slug) VALUES('click-a','nte');`);
let failAggregate=false;
const db={prepare(sql){return {sql,values:[],bind(...values){this.values=values;return this},async first(){return sqlite.prepare(sql).get(...this.values)},async run(){
  if(failAggregate && sql.startsWith('UPDATE click_logs')) throw new Error('simulated aggregate failure');
  return sqlite.prepare(sql).run(...this.values);
}}},async batch(statements){sqlite.exec('BEGIN');try{const results=[];for(const stmt of statements) results.push(await stmt.run());sqlite.exec('COMMIT');return results;}catch(error){sqlite.exec('ROLLBACK');throw error}}};
const {GET}=await load('src/pages/api/postback/afbooster.ts',{DB:db,POSTBACK_SECRET:'test-only'});
const postbackRequest = (tx, status, payout = '1') => {
  const query = new URLSearchParams({ click_id: 'click-a', tx_id: tx, status, payout });
  return new Request(`https://nexrivium.com/api/postback/afbooster?${query}`, {
    headers: { 'x-postback-key': 'test-only' },
  });
};
const postback = (tx, status) => GET({ request: postbackRequest(tx, status) });
assert.equal((await postback('A','approved')).status,200);
assert.equal((await postback('B','rejected')).status,200);
assert.equal(sqlite.prepare('SELECT converted FROM click_logs').get().converted,1);
assert.equal((await postback('A','cancelled')).status,200);
assert.equal(sqlite.prepare('SELECT converted FROM click_logs').get().converted,0);
assert.equal((await postback('B','approved')).status,200);
assert.equal(sqlite.prepare('SELECT converted FROM click_logs').get().converted,1);
failAggregate=true;
assert.equal((await postback('C','approved')).status,500);
assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM conversions WHERE transaction_id='C'").get().n,0);
assert.equal(sqlite.prepare('SELECT converted FROM click_logs').get().converted,1);
failAggregate = false;
sqlite.exec(`
  ALTER TABLE click_logs ADD COLUMN gclid TEXT;
  ALTER TABLE click_logs ADD COLUMN gbraid TEXT;
  ALTER TABLE click_logs ADD COLUMN wbraid TEXT;
  ALTER TABLE click_logs ADD COLUMN utm_source TEXT;
  ALTER TABLE click_logs ADD COLUMN utm_medium TEXT;
  ALTER TABLE click_logs ADD COLUMN utm_campaign TEXT;
  UPDATE click_logs SET gclid = 'mock-click';
`);
const { GET: dispatch } = await load('src/pages/api/postback/afbooster.ts', {
  DB: db,
  POSTBACK_SECRET: 'test-only',
  GOOGLE_ADS_CUSTOMER_ID: '123-456-7890',
  GOOGLE_ADS_CONVERSION_ACTION_ID: '7903017486',
  GOOGLE_ADS_ACCESS_TOKEN: 'test-only',
});
const deliveries = [];
const originalFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  assert.equal(url, 'https://datamanager.googleapis.com/v1/events:ingest');
  deliveries.push(JSON.parse(options.body));
  return Response.json({ requestId: 'mock-request' });
};
try {
  const work = [];
  const locals = {
    cfContext: { waitUntil: promise => work.push(promise) },
    runtime: { get ctx() { throw new Error('Legacy Astro context must not be read'); } },
  };
  for (const status of ['pending', 'rejected', 'cancelled']) {
    assert.equal((await dispatch({ request: postbackRequest('42', status, '12.35'), locals })).status, 200);
  }
  assert.equal(work.length, 0);
  for (const status of ['approve', 'approved']) {
    assert.equal((await dispatch({ request: postbackRequest('42', status, '12.35'), locals })).status, 200);
  }
  assert.equal(work.length, 2);
  await Promise.all(work);
  assert.equal(deliveries.length, 2);
  for (const body of deliveries) {
    assert.equal(body.destinations[0].operatingAccount.accountId, '1234567890');
    assert.equal(body.destinations[0].productDestinationId, '7903017486');
    assert.equal(body.events[0].transactionId, 'afb_42');
    assert.equal(body.events[0].conversionValue, 6.18);
    assert.equal(body.events[0].eventSource, 'WEB');
    assert.deepEqual(body.events[0].adIdentifiers, { gclid: 'mock-click' });
    assert.equal('consent' in body, false);
  }
  assert.equal((await dispatch({ request: postbackRequest('', 'approved', '12.35'), locals })).status, 200);
  await Promise.all(work);
  assert.equal(deliveries.length, 2);

  // Verify GA4_SERVICE_ACCOUNT_JSON JWT signing path + single click-ID preference (gclid over gbraid)
  sqlite.exec("UPDATE click_logs SET gclid = 'mock-gclid-primary', gbraid = 'mock-gbraid-secondary'");
  const { generateKeyPairSync } = await import('node:crypto');
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
  const saDeliveries = [];
  let tokenCalls = 0;
  globalThis.fetch = async (url, options) => {
    if (url === 'https://oauth2.googleapis.com/token') {
      tokenCalls++;
      assert.ok(String(options.body).includes('jwt-bearer'));
      return Response.json({ access_token: 'sa-dm-token', expires_in: 3600 });
    }
    assert.equal(url, 'https://datamanager.googleapis.com/v1/events:ingest');
    assert.equal(options.headers.Authorization, 'Bearer sa-dm-token');
    saDeliveries.push(JSON.parse(options.body));
    return Response.json({ requestId: 'mock-sa-request' });
  };
  const { GET: dispatchSa } = await load('src/pages/api/postback/afbooster.ts', {
    DB: db,
    POSTBACK_SECRET: 'test-only',
    GOOGLE_ADS_CUSTOMER_ID: '8036363782',
    GOOGLE_ADS_CONVERSION_ACTION_ID: '7903017486',
    GA4_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: 'test-sa@example.iam.gserviceaccount.com', private_key: privateKey }),
  });
  const saWork = [];
  const saLocals = { cfContext: { waitUntil: p => saWork.push(p) } };
  assert.equal((await dispatchSa({ request: postbackRequest('qeNtLeY6zNE', 'approve', '11'), locals: saLocals })).status, 200);
  await Promise.all(saWork);
  assert.equal(tokenCalls, 1);
  assert.equal(saDeliveries.length, 1);
  assert.equal(saDeliveries[0].events[0].conversionValue, 5.5);
  assert.equal(saDeliveries[0].events[0].transactionId, 'afb_qeNtLeY6zNE');
  assert.deepEqual(saDeliveries[0].events[0].adIdentifiers, { gclid: 'mock-gclid-primary' });

  // Second call must reuse cachedDataManagerToken and round 2.01 * 50% => 1.01 without IEEE-754 drift
  assert.equal((await dispatchSa({ request: postbackRequest('tx_float_edge', 'approved', '2.01'), locals: saLocals })).status, 200);
  await Promise.all(saWork);
  assert.equal(tokenCalls, 1, 'Service account Data Manager token must be cached in memory');
  assert.equal(saDeliveries.length, 2);
  assert.equal(saDeliveries[1].events[0].conversionValue, 1.01);

  // Verify GA4 Measurement Protocol S2S uses neutral "install" + "purchase" at 50% and stitches ga_client_id + ga_session_id
  sqlite.exec(`
    ALTER TABLE click_logs ADD COLUMN ga_client_id TEXT;
    ALTER TABLE click_logs ADD COLUMN ga_session_id TEXT;
    UPDATE click_logs SET ga_client_id = '987654321.1732550000', ga_session_id = '1732550111';
  `);
  const mpDeliveries = [];
  globalThis.fetch = async (url, options) => {
    if (String(url).startsWith('https://www.google-analytics.com/mp/collect')) {
      mpDeliveries.push(JSON.parse(options.body));
      return new Response(null, { status: 204 });
    }
    return Response.json({ requestId: 'mock-sa-request' });
  };
  const { GET: dispatchGa4 } = await load('src/pages/api/postback/afbooster.ts', {
    DB: db,
    POSTBACK_SECRET: 'test-only',
    GA4_MEASUREMENT_ID: 'G-NY73X4NS13',
    GA4_API_SECRET: 'mp-secret-test',
  });
  const mpWork = [];
  assert.equal((await dispatchGa4({ request: postbackRequest('tx_ga4_mp', 'approved', '11'), locals: { cfContext: { waitUntil: p => mpWork.push(p) } } })).status, 200);
  await Promise.all(mpWork);
  assert.equal(mpDeliveries.length, 1);
  assert.equal(mpDeliveries[0].client_id, '987654321.1732550000');
  assert.deepEqual(mpDeliveries[0].events.map(e => e.name), ['install', 'purchase']);
  assert.equal(mpDeliveries[0].events[0].params.value, 5.5);
  assert.equal(mpDeliveries[0].events[0].params.session_id, 1732550111);
  assert.equal(mpDeliveries[0].events[1].params.value, 5.5);
  assert.ok(!/afbooster|affiliate|payout/i.test(JSON.stringify(mpDeliveries[0])), 'Never mention affiliate/AFBooster/payout in Google payloads');

  // S2S consent_granted gating (0009): 0 blocks GA4 MP, null (legacy) and 1 allow GA4 MP
  sqlite.exec('ALTER TABLE click_logs ADD COLUMN consent_granted INTEGER;');
  sqlite.exec("UPDATE click_logs SET consent_granted = 0 WHERE click_id = 'click-a'");
  assert.equal((await dispatchGa4({ request: postbackRequest('tx_ga4_mp_denied', 'approved', '11'), locals: { cfContext: { waitUntil: p => mpWork.push(p) } } })).status, 200);
  await Promise.all(mpWork);
  assert.equal(mpDeliveries.length, 1, 'consent_granted=0 must block GA4 MP S2S dispatch');

  sqlite.exec("UPDATE click_logs SET consent_granted = NULL WHERE click_id = 'click-a'");
  assert.equal((await dispatchGa4({ request: postbackRequest('tx_ga4_mp_legacy_null', 'approved', '11'), locals: { cfContext: { waitUntil: p => mpWork.push(p) } } })).status, 200);
  await Promise.all(mpWork);
  assert.equal(mpDeliveries.length, 2, 'Historical consent_granted=NULL preserves GA4 MP S2S dispatch');

  sqlite.exec("UPDATE click_logs SET consent_granted = 1 WHERE click_id = 'click-a'");
  assert.equal((await dispatchGa4({ request: postbackRequest('tx_ga4_mp_granted', 'approved', '11'), locals: { cfContext: { waitUntil: p => mpWork.push(p) } } })).status, 200);
  await Promise.all(mpWork);
  assert.equal(mpDeliveries.length, 3, 'consent_granted=1 sends GA4 MP S2S dispatch');
  // Duplicate approved postback for the same transaction_id must not double-count GA4 MP.
  assert.equal((await dispatchGa4({ request: postbackRequest('tx_ga4_mp_granted', 'approved', '11'), locals: { cfContext: { waitUntil: p => mpWork.push(p) } } })).status, 200);
  await Promise.all(mpWork);
  assert.equal(mpDeliveries.length, 3, 'Duplicate approved postback must not re-send GA4 MP');

  // P1-1: Never overwrite originalClick.country with webhook server cf-ipcountry; inherit originalClick.country when missing
  sqlite.exec("UPDATE click_logs SET country = 'FR' WHERE click_id = 'click-a'");
  const nlServerReq = new Request('https://nexrivium.com/api/postback/afbooster?click_id=click-a&tx_id=tx_country_inherit&status=approved&payout=4.00', {
    headers: { 'x-postback-key': 'test-only', 'cf-ipcountry': 'NL' },
  });
  assert.equal((await dispatchGa4({ request: nlServerReq, locals: { cfContext: { waitUntil: p => mpWork.push(p) } } })).status, 200);
  await Promise.all(mpWork);
  assert.equal(sqlite.prepare("SELECT country FROM conversions WHERE transaction_id='tx_country_inherit'").get().country, 'FR');

  // P2-3 + P3-3 + formData: up to 6 decimals normalized to 2 decimals, formData country/id fallback, synthetic tx_id uses inherited offerId
  const formBody = new URLSearchParams({
    click_id: 'click-a',
    id: 'tx_form_id_1',
    payout: '12.3456',
    status: 'approved',
    country: ' de ',
  });
  const formReq = new Request('https://nexrivium.com/api/postback/afbooster', {
    method: 'POST',
    headers: {
      'x-postback-key': 'test-only',
      'cf-ipcountry': 'NL',
      'content-type': 'application/x-www-form-urlencoded',
    },
    body: formBody.toString(),
  });
  const formRes = await dispatch({ request: formReq, locals });
  assert.equal(formRes.status, 200);
  const formJson = await formRes.json();
  assert.equal(formJson.tx_id, 'tx_form_id_1');
  assert.equal(formJson.payout, 12.35);
  const formRow = sqlite.prepare("SELECT payout, country FROM conversions WHERE transaction_id='tx_form_id_1'").get();
  assert.equal(formRow.payout, '12.35');
  assert.equal(formRow.country, 'DE');
  await Promise.all(work);

  assert.equal((await dispatch({ request: postbackRequest('tx_too_many_decimals', 'approved', '1.2345678'), locals })).status, 400);

  const syntheticRes = await dispatch({ request: postbackRequest('', 'approved', '10.00'), locals });
  assert.equal(syntheticRes.status, 200);
  const syntheticJson = await syntheticRes.json();
  assert.equal(syntheticJson.offer_id, 'nte');
  assert.equal(syntheticJson.tx_id, 'click_click-a_nte');
} finally {
  globalThis.fetch = originalFetch;
}
sqlite.close();

// P2-6, 0009 & 0010: Drizzle migration journal includes 0007, 0008, 0009 and 0010
const journal = JSON.parse(readFileSync('migrations/meta/_journal.json', 'utf8'));
assert.equal(journal.entries.find(e => e.idx === 7)?.tag, '0007_click_logs_is_bot');
assert.equal(journal.entries.find(e => e.idx === 8)?.tag, '0008_click_logs_ga_session');
assert.equal(journal.entries.find(e => e.idx === 9)?.tag, '0009_click_logs_consent');
assert.equal(journal.entries.find(e => e.idx === 10)?.tag, '0010_click_logs_ip_index_and_admin_rl');

for (const path of ['src/pages/api/mcp/sse.ts','src/pages/api/mcp/messages.ts']) {
  const {ALL}=await load(path);
  const response=ALL();
  assert.equal(response.status,410);
  assert.equal((await response.json()).endpoint,'/api/mcp');
}

const {getAdminCorsHeaders, isAdminLoginRateLimited, recordAdminLoginAttempt} = await load('src/lib/server/security.ts');
assert.equal(getAdminCorsHeaders(new Request('https://nexrivium.com/api/admin/auth', {headers: {origin: 'https://sub.nexrivium.com'}}))['Access-Control-Allow-Origin'], 'https://sub.nexrivium.com');
assert.equal(getAdminCorsHeaders(new Request('https://nexrivium.com/api/admin/auth', {headers: {origin: 'http://sub.nexrivium.com'}}))['Access-Control-Allow-Origin'], 'https://nexrivium.com');
assert.equal(getAdminCorsHeaders(new Request('https://nexrivium.com/api/admin/auth', {headers: {origin: 'https://evilnexrivium.com'}}))['Access-Control-Allow-Origin'], 'https://nexrivium.com');

const kvStore = new Map();
const mockKv = {
  async get(k) { return kvStore.get(k) ?? null; },
  async put(k, v) { kvStore.set(k, v); },
  async delete(k) { kvStore.delete(k); },
};
const loginReq = new Request('https://nexrivium.com/api/admin/auth', {headers: {'cf-connecting-ip': '203.0.113.10'}});
for (let i = 0; i < 7; i++) await recordAdminLoginAttempt(loginReq, mockKv, false);
assert.equal(await isAdminLoginRateLimited(loginReq, mockKv), false);
await recordAdminLoginAttempt(loginReq, mockKv, false);
assert.equal(await isAdminLoginRateLimited(loginReq, mockKv), true);
await recordAdminLoginAttempt(loginReq, mockKv, true);
assert.equal(await isAdminLoginRateLimited(loginReq, mockKv), false);

const mediaWait = [];
const prevCaches = globalThis.caches;
globalThis.caches = { default: { async match() { return null; }, async put() {} } };
try {
  const {GET: getMedia} = await load('src/pages/media/[...key].ts', {
    MEDIA: { async get() { return { body: 'img', size: 3, httpEtag: '"e1"', httpMetadata: { contentType: 'image/webp' } }; } },
  });
  const mediaRes = await getMedia({
    params: { key: 'hero.webp' },
    request: new Request('https://nexrivium.com/media/hero.webp'),
    locals: {
      cfContext: { waitUntil: p => mediaWait.push(p) },
      runtime: { get ctx() { throw new Error('Legacy Astro runtime.ctx must not be accessed'); } },
    },
  });
  assert.equal(mediaRes.status, 200);
  assert.equal(mediaWait.length, 1);
  await Promise.all(mediaWait);
} finally {
  if (prevCaches === undefined) delete globalThis.caches;
  else globalThis.caches = prevCaches;
}

const {readLocaleCookie} = await load('src/lib/locales.ts');
assert.equal(readLocaleCookie('nx_lang=%'), null, 'Malformed percent-encoding in nx_lang cookie must not throw URIError');
assert.equal(readLocaleCookie('nx_lang=%; nx_lang=fr'), 'fr');

const {executeMcpTool} = await load('src/lib/mcp-handler.ts');
const mcpDb = {
  prepare() {
    return {
      bind() { return this; },
      async all() { return { results: [{ ok: 1 }] }; },
    };
  },
};
await assert.rejects(
  () => executeMcpTool('execute_sql_query', { query: 'WITH x AS (SELECT 1) DELETE FROM articles' }, { DB: mcpDb }, { permissions: 'all' }),
  /Opération interdite/,
  'Writable CTE must be rejected by execute_sql_query',
);
const safeCte = await executeMcpTool('execute_sql_query', { query: "WITH x AS (SELECT 'DELETE' AS word) SELECT word FROM x" }, { DB: mcpDb }, { permissions: 'all' });
assert.equal(safeCte.success, true);
await assert.rejects(
  () => executeMcpTool('execute_sql_query', { query: "SELECT value FROM site_settings WHERE key = 'meta_settings'" }, { DB: mcpDb }, { permissions: 'all' }),
  /Accès interdit/,
  'Legacy meta_settings key must be blocked in execute_sql_query',
);
await assert.rejects(
  () => executeMcpTool('execute_sql_query', { query: 'SELECT value FROM site_settings WHERE key = ?', params: ['meta_settings'] }, { DB: mcpDb }, { permissions: 'all' }),
  /Accès interdit/,
  'Bound meta_settings parameter must be blocked in execute_sql_query',
);
for (const quotedQuery of [
  'SELECT * FROM "mcp_api_keys"',
  'SELECT * FROM "sqlite_master"',
  'SELECT * FROM admin_login_limits',
]) {
  await assert.rejects(
    () => executeMcpTool('execute_sql_query', { query: quotedQuery }, { DB: mcpDb }, { permissions: 'all' }),
    /Accès interdit/,
    `Quoted or sensitive table query must be blocked: ${quotedQuery}`,
  );
}
const deleteBatchSql = [];
const deleteDb = {
  prepare(sql) { return { sql, bind(...vals) { this.vals = vals; return this; } }; },
  async batch(stmts) { deleteBatchSql.push(...stmts.map(s => s.sql)); return []; },
};
await executeMcpTool('delete_article', { id: 99 }, { DB: deleteDb }, { permissions: 'all' });
assert.equal(deleteBatchSql.length, 3, 'delete_article must atomically clear dependent rows before deleting article');
assert.ok(deleteBatchSql[0].includes('article_tags') && deleteBatchSql[1].includes('article_translation_jobs') && deleteBatchSql[2].includes('articles'));
const mixedSettingsDb = {
  prepare() {
    return {
      bind() { return this; },
      async all() {
        return {
          results: [
            { key: 'homepage_config', value: '{"ok":true}' },
            { key: 'meta_settings', value: '{"access_token":"secret"}' },
            { key: 'custom', value: '{"access_token":"leaked"}' },
          ],
        };
      },
    };
  },
};
const filteredRes = await executeMcpTool('execute_sql_query', { query: 'SELECT * FROM site_settings' }, { DB: mixedSettingsDb }, { permissions: 'all' });
assert.equal(filteredRes.results_count, 1);
assert.equal(filteredRes.results[0].key, 'homepage_config');
const prevMcpFetch = globalThis.fetch;
globalThis.fetch = async (url) => {
  assert.equal(url, 'https://api.afbooster.com/mcp');
  return Response.json({
    result: {
      content: [{
        text: JSON.stringify({
          offers: [{ id: 20305, name: 'Once Human - PC', status: 'active', geo: ['US', 'TW'], tracking_link: 'https://afb.nexrivium.com/5J0D/2J3J5/' }],
        }),
      }],
    },
  });
};
try {
  let readOnlyWrites = 0;
  const liveMcpDb = {
    prepare() {
      return {
        bind() { return this; },
        async first() { return null; },
        async run() { readOnlyWrites++; return { success: true }; },
      };
    },
  };
  const liveOffers = await executeMcpTool('get_afbooster_offers', { live: true, geo: 'US' }, { DB: liveMcpDb, AFBOOSTER_TOKEN: 'test-afb' }, { permissions: 'read_only' });
  assert.equal(liveOffers.source, 'live');
  assert.equal(liveOffers.total, 1);
  assert.equal(readOnlyWrites, 0, 'read_only get_afbooster_offers(live:true) must not write to site_settings');
} finally {
  globalThis.fetch = prevMcpFetch;
}

// Atomic D1 admin rate limit + escaped LIKE search wildcard regression checks
const rlSqlite = new DatabaseSync(':memory:');
rlSqlite.exec('CREATE TABLE admin_login_limits (ip_hash TEXT PRIMARY KEY, failures INTEGER NOT NULL DEFAULT 0, expires_at INTEGER NOT NULL);');
const rlDb = {
  prepare(sql) {
    return {
      values: [],
      bind(...v) { this.values = v; return this; },
      async first() { return rlSqlite.prepare(sql).get(...this.values); },
      async run() { return rlSqlite.prepare(sql).run(...this.values); },
    };
  },
};
for (let i = 0; i < 7; i++) await recordAdminLoginAttempt(loginReq, undefined, false, rlDb);
assert.equal(await isAdminLoginRateLimited(loginReq, undefined, rlDb), false);
await recordAdminLoginAttempt(loginReq, undefined, false, rlDb);
assert.equal(await isAdminLoginRateLimited(loginReq, undefined, rlDb), true);
await recordAdminLoginAttempt(loginReq, undefined, true, rlDb);
assert.equal(await isAdminLoginRateLimited(loginReq, undefined, rlDb), false);
rlSqlite.close();

const { searchArticles } = await load('src/lib/queries.ts');
let capturedSearchSql = '';
let capturedSearchBind = '';
await searchArticles({
  prepare(sql) {
    capturedSearchSql = sql;
    return {
      bind(term) { capturedSearchBind = term; return this; },
      async all() { return { results: [] }; },
    };
  },
}, '%_test', 10);
assert.ok(capturedSearchSql.includes("ESCAPE '\\'"), 'searchArticles must escape LIKE wildcards');
assert.equal(capturedSearchBind, '%\\%\\_test%');

const {
  buildCachedHtmlHitResponse,
  buildHtmlEdgeCacheKey,
  isCacheableHtmlPath,
  registerMediaCdnRewriter,
  rewriteLinkHeaderMediaToCdn,
  rewriteMediaPathToCdn,
  storeHtmlInEdgeCache,
} = await load('src/lib/server/edge-cache.ts');
assert.equal(rewriteMediaPathToCdn('/media/editorial/2026-11-17/cover.webp'), 'https://media.nexrivium.com/editorial/2026-11-17/cover.webp');
assert.equal(rewriteMediaPathToCdn('https://nexrivium.com/media/hero.mp4'), 'https://media.nexrivium.com/hero.mp4');
assert.equal(rewriteMediaPathToCdn('/assets/logo.png'), null);
assert.equal(rewriteMediaPathToCdn('//evil.example/media/x.webp'), null);
assert.equal(
  rewriteLinkHeaderMediaToCdn('</media/hero.webp>; rel=preload; as=image, <https://media.nexrivium.com>; rel=preconnect'),
  '<https://media.nexrivium.com/hero.webp>; rel=preload; as=image, <https://media.nexrivium.com>; rel=preconnect',
);
const frClick1 = buildHtmlEdgeCacheKey(new URL('https://nexrivium.com/fr/guides/nte-steam-windows?gclid=aaa&utm_source=google'), 'FR', false);
const frClick2 = buildHtmlEdgeCacheKey(new URL('https://nexrivium.com/fr/guides/nte-steam-windows?gclid=bbb&fbclid=ccc'), 'FR', false);
const jpClick = buildHtmlEdgeCacheKey(new URL('https://nexrivium.com/fr/guides/nte-steam-windows?gclid=aaa'), 'JP', false);
const botClick = buildHtmlEdgeCacheKey(new URL('https://nexrivium.com/fr/guides/nte-steam-windows'), 'FR', true);
assert.equal(frClick1.url, frClick2.url, 'Different campaign click IDs in same country share warm HTML edge cache');
assert.notEqual(frClick1.url, jpClick.url, 'HTML edge cache is strictly isolated by country');
assert.notEqual(frClick1.url, botClick.url, 'HTML edge cache separates bots from humans');
const cookiesSlashFr = buildHtmlEdgeCacheKey(new URL('https://nexrivium.com/cookies/?lang=FR'), 'FR', false);
const cookiesSlashDe = buildHtmlEdgeCacheKey(new URL('https://nexrivium.com/cookies?lang=de'), 'FR', false);
assert.notEqual(cookiesSlashFr.url, cookiesSlashDe.url, '/cookies/ trailing slash preserves lang isolation');
assert.ok(cookiesSlashFr.url.includes('lang=fr'));
assert.equal(isCacheableHtmlPath(new URL('https://nexrivium.com/nte/play?offer=20246'), new Request('https://nexrivium.com/nte/play')), false);
assert.equal(isCacheableHtmlPath(new URL('https://nexrivium.com/search?q=rtx'), new Request('https://nexrivium.com/search?q=rtx')), false);
assert.equal(isCacheableHtmlPath(new URL('https://nexrivium.com/admin.html'), new Request('https://nexrivium.com/admin.html')), false);
assert.equal(
  isCacheableHtmlPath(new URL('https://nexrivium.com/guides/test'), new Request('https://nexrivium.com/guides/test', { headers: { authorization: 'Bearer x' } })),
  false,
);

const prevEdgeRewriter = globalThis.HTMLRewriter;
globalThis.HTMLRewriter = class {
  constructor() { this.handlers = []; }
  on(selector, handler) { this.handlers.push({ selector, handler }); return this; }
  transform(res) {
    const scriptNonce = this.handlers.find(h => h.selector === 'script');
    return new Response(res.body, {
      status: res.status,
      headers: res.headers,
    });
  }
};
try {
  const storedMap = new Map();
  const edgeWait = [];
  const fakeCache = {
    async put(req, res) { storedMap.set(req.url, res); },
  };
  const liveRes = new Response('<html><script nonce="0123456789abcdef0123456789abcdef"></script></html>', {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "script-src 'self' 'nonce-0123456789abcdef0123456789abcdef'",
      'Cache-Control': 'private, no-store',
      'X-Edge-Cache': 'MISS',
      'Set-Cookie': 'test=1',
    },
  });
  await storeHtmlInEdgeCache(fakeCache, frClick1, liveRes, { cfContext: { waitUntil: p => edgeWait.push(p) } });
  await Promise.all(edgeWait);
  const cachedEntry = storedMap.get(frClick1.url);
  assert.ok(cachedEntry);
  assert.equal(cachedEntry.headers.get('Cache-Control'), 'public, max-age=600');
  assert.equal(cachedEntry.headers.get('Set-Cookie'), null);
  assert.equal(await liveRes.text(), '<html><script nonce="0123456789abcdef0123456789abcdef"></script></html>', 'Original stream stays readable');

  const hitRes = buildCachedHtmlHitResponse(cachedEntry, new URL('https://nexrivium.com/'), 'fedcba9876543210fedcba9876543210');
  assert.equal(hitRes.headers.get('X-Edge-Cache'), 'HIT');
  assert.equal(hitRes.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(hitRes.headers.get('Vary'), 'Accept-Language, Cookie, User-Agent');
  assert.ok(hitRes.headers.get('Content-Security-Policy').includes("'nonce-fedcba9876543210fedcba9876543210'"));
  assert.ok(!hitRes.headers.get('Content-Security-Policy').includes('0123456789abcdef0123456789abcdef'));

  const rewriterTracker = new globalThis.HTMLRewriter();
  registerMediaCdnRewriter(rewriterTracker);
  const imgHandler = rewriterTracker.handlers.find(h => h.selector === 'img, video, source').handler;
  const attrs = new Map([['src', '/media/cover.webp'], ['data-video-src', '/media/clip.mp4']]);
  imgHandler.element({ getAttribute: k => attrs.get(k) ?? null, setAttribute: (k, v) => attrs.set(k, v) });
  assert.equal(attrs.get('src'), 'https://media.nexrivium.com/cover.webp');
  assert.equal(attrs.get('data-video-src'), 'https://media.nexrivium.com/clip.mp4');
} finally {
  if (prevEdgeRewriter === undefined) delete globalThis.HTMLRewriter;
  else globalThis.HTMLRewriter = prevEdgeRewriter;
}

console.log('PASS: editorial XSS, formatting, SSR headers, admin CORS/rate-limit, R2 cache waitUntil, edge HTML/CDN cache, MCP CTE guard, cookie URI safety, admin partner rendering, conversion aggregation/rollback, retired SSE');
