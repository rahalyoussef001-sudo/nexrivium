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
assert.equal(searchLink.children[0].src,'/assets/logo.png');
assert.equal(searchLink.href,'/guides/'+encodeURIComponent(searchContext.currentResults[0].slug));
assert.equal(searchLink.children[1].children[0].children[0].textContent,hostileText);
assert.equal(searchLink.children[1].children[1].textContent,hostileText);
assert.equal(searchLink.children[1].children[2].textContent,hostileText);
assert.equal(vm.runInContext("safeCoverUrl('https://user:pass@example.com/a.png')",searchContext),'/assets/logo.png');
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
assert.ok(readFileSync('public/admin.html','utf8').indexOf('/admin-security.js') < readFileSync('public/admin.html','utf8').indexOf('src="admin.js"'));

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
    assert.equal(body.events[0].conversionValue, 3.71);
    assert.equal(body.events[0].eventSource, 'WEB');
    assert.equal('consent' in body, false);
  }
  assert.equal((await dispatch({ request: postbackRequest('', 'approved', '12.35'), locals })).status, 200);
  await Promise.all(work);
  assert.equal(deliveries.length, 2);
} finally {
  globalThis.fetch = originalFetch;
}
sqlite.close();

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
