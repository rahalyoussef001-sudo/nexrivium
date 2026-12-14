import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import { build } from 'esbuild';
import * as geo from '../src/lib/offer-geo.ts';
import * as policy from '../src/lib/consent-policy.ts';
import * as automated from '../src/lib/automated-visitor.ts';
import { attributionConsent, advertisingConsent } from '../src/lib/consent-policy.ts';
for (const region of ['FR', 'GB', 'XX', 'US']) for (const choice of ['', 'granted', 'denied']) {
    const cookie = choice ? `rp-consent=${choice}` : '';
    assert.equal(attributionConsent(region, cookie), choice === 'granted' || region === 'US' && !choice);
    assert.equal(advertisingConsent(cookie), choice === 'granted');
}
const play = fs.readFileSync('src/pages/[slug]/play.ts', 'utf8');
const offers = [{ id: 20237, status: 'active', geos: ['US', 'FR'], trackingLink: 'https://afb.nexrivium.com/fixture-mac' }, { id: 20246, status: 'active', geos: ['US', 'FR'], trackingLink: 'https://afb.nexrivium.com/fixture-win' }];
const logs = [];
let trackingLinkStub = null;
const DB = { prepare(sql) { let args = []; return { bind(...a) { args = a; return this }, async first() { if (sql.includes('afbooster_gaming_offers')) return { value: JSON.stringify({ offers }) }; if (sql.includes('tracking_links')) return trackingLinkStub; return null }, async run() { if (sql.includes('INTO click_logs')) logs.push(args); return { success: true, meta: { changes: 1 } } } } } };
const mockEnv = { DB, IP_HASH_SECRET: 'local-test' };
const exports = {};
const js = ts.transpileModule(play, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
new Function('require', 'exports', js)(name => {
    if (name === 'cloudflare:workers') return { env: mockEnv };
    if (name.endsWith('/offer-geo')) return geo;
    if (name.endsWith('/consent-policy')) return policy;
    if (name.endsWith('/automated-visitor')) return automated;
    throw Error('Unexpected dependency ' + name);
}, exports);
for (const cookie of ['', 'rp-consent=granted', 'rp-consent=denied']) {
    const request = new Request('https://nexrivium.com/star-trek-fleet-command/play?offer=20237&geo=US&gclid=local-test&placement=article_cta&utm_campaign=camp-1&utm_source=google', { headers: { 'user-agent': 'Mozilla/5.0 Windows NT 10.0', 'cf-ipcountry': 'FR', cookie, referer: 'https://nexrivium.com/en/guides/star-trek-fleet-command-desktop-installation' } });
    const response = await exports.GET({ params: { slug: 'star-trek-fleet-command' }, request, locals: {} });
    assert.equal(response.status, 302, 'Consent never prevents eligible navigation');
    const destination = new URL(response.headers.get('location'));
    const hasConsent = cookie === 'rp-consent=granted';
    assert.equal(destination.searchParams.has('gclid'), hasConsent);
    assert.equal(destination.searchParams.get('sub2'), hasConsent ? 'camp-1' : null, 'sub2 carries utm_campaign only with attribution consent');
    assert.equal(destination.searchParams.get('sub3'), hasConsent ? 'article_cta' : null, 'sub3 carries placement only with attribution consent');
    assert.equal(destination.searchParams.get('sub4'), hasConsent ? 'google_ads' : null, 'sub4 identifies Google Ads only with attribution consent');
    assert.ok(destination.searchParams.get('sub1'), 'Partner correlation ID preserved without advertising IDs');
}
for (const [ua, extraHeaders, label] of [
    ['Mozilla/5.0 (X11; Linux x86_64)', {}, 'Linux'],
    ['Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)', {}, 'ChromeOS'],
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64)', { 'sec-ch-ua-mobile': '?1' }, 'Mobile client hint'],
]) {
    const rejected = await exports.GET({ params: { slug: 'nte' }, request: new Request('https://nexrivium.com/nte/play?offer=20246', { headers: { 'user-agent': ua, 'cf-ipcountry': 'US', ...extraHeaders } }), locals: {} });
    assert.equal(rejected.status, 422, `${label} must be rejected for Windows-only offer`);
}
const blocked = await exports.GET({ params: { slug: 'star-trek-fleet-command' }, request: new Request('https://nexrivium.com/star-trek-fleet-command/play?offer=20237&geo=US', { headers: { 'user-agent': 'Mozilla/5.0 Windows NT 10.0', 'cf-ipcountry': 'BR' } }), locals: {} });
assert.equal(blocked.status, 451, 'Query country cannot override an ineligible actual country');
const macWin = await exports.GET({ params: { slug: 'nte' }, request: new Request('https://nexrivium.com/nte/play?offer=20246', { headers: { 'user-agent': 'Mozilla/5.0 Macintosh Intel Mac OS X', 'cf-ipcountry': 'US' } }), locals: {} });
assert.equal(macWin.status, 422, 'Mac cannot use Windows-only affiliate offer');

// Blog redirects always keep AFBooster source=nxrv; paid channels stay separated via sub4 and never reuse each other's IDs.
for (const [query, expectedChannel, expectedGoogleId, expectedVisitor] of [
    ['utm_source=mgid&utm_medium=native&utm_campaign=mg-camp&mgdid=mg-click&gclid=stale-google', 'mgid', null, 'mg-click'],
    ['gclid=google-click&utm_campaign=google-camp', 'google_ads', 'google-click', null],
    ['utm_source=google&utm_medium=cpc&gclid=google-click&mgdid=stale-mgid', 'google_ads', 'google-click', null],
    ['', 'blog', null, null],
]) {
    const response = await exports.GET({params:{slug:'nte'}, request:new Request('https://nexrivium.com/nte/play?offer=20246&'+query, {headers:{'user-agent':'Mozilla/5.0 Windows NT 10.0','cf-ipcountry':'US',cookie:'rp-consent=granted',referer:'https://nexrivium.com/en/reviews/nte'}}),locals:{}});
    assert.equal(response.status,302);
    const destination=new URL(response.headers.get('location'));
    assert.equal(destination.searchParams.get('source'),'nxrv');
    assert.equal(destination.searchParams.get('sub4'),expectedChannel);
    assert.equal(destination.searchParams.get('gclid'),expectedGoogleId);
    assert.equal(destination.searchParams.get('visitor_id'),expectedVisitor);
    assert.ok(destination.searchParams.get('sub1').startsWith('nx_c_'));
    assert.notEqual(destination.searchParams.get('sub1'),expectedVisitor);
}

const middleware = fs.readFileSync('src/middleware.ts', 'utf8');
offers.push({ id: 20331, status: 'active', geos: ['US'], trackingLink: 'https://afb.nexrivium.com/fixture-endfield-direct' }, { id: 20333, status: 'active', geos: ['US'], trackingLink: 'https://afb.nexrivium.com/fixture-endfield-steam' });
trackingLinkStub = { destination_url: 'https://afb.nexirivium.com/5J0D/2J1A6/', title: 'Arknights: Endfield', active: 1 };
const typoBlocked = await exports.GET({ params: { slug: 'arknights-endfield' }, request: new Request('https://nexrivium.com/arknights-endfield/play', { headers: { 'user-agent': 'Mozilla/5.0 Windows NT 10.0', 'cf-ipcountry': 'BR' } }), locals: {} });
assert.equal(typoBlocked.status, 451, 'Legacy afb.nexirivium.com tracking_links remain GEO fail-closed');
trackingLinkStub = null;
const originalFetch = globalThis.fetch;
const capiCalls = [];
const waitPromises = [];
globalThis.fetch = async (url, init) => { capiCalls.push({ url: String(url), init }); return Response.json({ events_received: 1 }); };
try {
    mockEnv.META_PIXEL_ID = '1439478961333044';
    mockEnv.META_CAPI_ACCESS_TOKEN = 'test-capi-token';
    const locals = { cfContext: { waitUntil: p => waitPromises.push(p) }, runtime: { get ctx() { throw new Error('Legacy Astro runtime.ctx must not be accessed'); } } };
    const capiResponse = await exports.GET({ params: { slug: 'nte' }, request: new Request('https://nexrivium.com/nte/play?offer=20246&placement=capi_test&ref_page=%2Ffr%2Fguides%2Fnte-steam-windows', { headers: { 'user-agent': 'Mozilla/5.0 Windows NT 10.0', 'cf-ipcountry': 'US', 'cookie': 'rp-consent=granted' } }), locals });
    assert.equal(capiResponse.status, 302, 'Meta CAPI dispatch must use locals.cfContext without touching runtime.ctx');
    await Promise.all(waitPromises);
    assert.equal(capiCalls.length, 1);
    assert.equal(capiCalls[0].url, 'https://graph.facebook.com/v26.0/1439478961333044/events');
    assert.equal(capiCalls[0].init.headers.Authorization, 'Bearer test-capi-token');
    assert.equal(JSON.parse(capiCalls[0].init.body).data[0].event_source_url, 'https://nexrivium.com/fr/guides/nte-steam-windows');
} finally {
    delete mockEnv.META_PIXEL_ID;
    delete mockEnv.META_CAPI_ACCESS_TOKEN;
    globalThis.fetch = originalFetch;
}
offers.push({ id: 20331, status: 'active', geos: ['US'], trackingLink: 'https://afb.nexrivium.com/fixture-endfield-direct' }, { id: 20333, status: 'active', geos: ['US'], trackingLink: 'https://afb.nexrivium.com/fixture-endfield-steam' });
for (const id of ['20116', '20331', '20333']) {
    const response = await exports.GET({ params: { slug: 'arknights-endfield' }, request: new Request(`https://nexrivium.com/arknights-endfield/play?offer=${id}`, { headers: { 'user-agent': 'Mozilla/5.0 Windows NT 10.0', 'cf-ipcountry': 'US' } }), locals: {} });
    assert.equal(response.status, 302);
    assert.equal(new URL(response.headers.get('location')).pathname, id === '20333' ? '/fixture-endfield-steam' : '/fixture-endfield-direct', 'Explicit Steam links retain their offer; legacy links use direct Windows');
}
const endfieldBlocked = await exports.GET({ params: { slug: 'arknights-endfield' }, request: new Request('https://nexrivium.com/arknights-endfield/play?offer=20333', { headers: { 'user-agent': 'Mozilla/5.0 Windows NT 10.0', 'cf-ipcountry': 'BR' } }), locals: {} });
assert.equal(endfieldBlocked.status, 451, 'Steam cannot bypass its own country eligibility');
assert.ok(middleware.includes("'private, no-store'"), 'Regionalized HTML is not shared across countries');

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
        plugins: [{
            name: 'middleware-cache-test', setup(builder) {
                builder.onResolve({ filter: /^astro:middleware$/ }, () => ({ path: 'middleware', namespace: 'cache-test' }));
                builder.onResolve({ filter: /^cloudflare:workers$/ }, () => ({ path: 'workers', namespace: 'cache-test' }));
                builder.onLoad({ filter: /.*/, namespace: 'cache-test' }, ({ path }) => ({
                    contents: path === 'middleware' ? 'export const defineMiddleware = handler => handler;' : 'export const env = {};',
                    loader: 'js',
                }));
            }
        }],
    });
    const { onRequest } = await import('data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].text).toString('base64'));
    let cacheChecks = 0;
    for (const country of ['US', 'FR']) {
        for (const path of ['/about', '/authors', '/authors/test', '/editorial-policy', '/review-methodology', '/legal-notice', '/privacy', '/cookies', '/games', '/reviews/test']) {
            const url = new URL(path, 'https://nexrivium.com');
            const request = new Request(url, { headers: { 'user-agent': 'Mozilla/5.0', 'cf-ipcountry': country } });
            const body = `<html><body data-country="${country}">Trust page</body></html>`;
            const response = await onRequest({ url, request }, async () => new Response(body, {
                headers: { 'content-type': 'text/html', 'cache-control': 'public, s-maxage=300' },
            }));
            assert.equal(response.headers.get('cache-control'), 'private, no-store', `${country} ${path} cannot share country-specific consent`);
            assert.equal(response.status, 200);
            assert.equal(await response.text(), body);
            cacheChecks++;
        }
    }
    for (const [path, contentType] of [['/assets/test.css', 'text/css'], ['/api/test', 'application/json']]) {
        const url = new URL(path, 'https://nexrivium.com');
        const request = new Request(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
        const response = await onRequest({ url, request }, async () => new Response('{}', {
            headers: { 'content-type': contentType, 'cache-control': 'public, max-age=3600' },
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
