import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { measurementContext } from '../src/lib/measurement.ts';

const scenarios = [
  ['/', 'home', 'none'], ['/guides', 'category', 'guides'], ['/hardware', 'category', 'hardware'],
  ['/reviews/where-winds-meet', 'article', 'reviews'], ['/news/engine', 'article', 'news'],
  ['/guides/once-human-stardust', 'article', 'guides'],
  ['/ja/guides/endfield-pc-installation', 'installation_guide', 'guides'],
  ['/fr/guides/nte-steam-windows', 'installation_guide', 'guides'],
  ['/authors', 'author_index', 'none'], ['/authors/editor', 'author', 'none'],
  ['/about', 'editorial', 'none'], ['/privacy', 'editorial', 'none'],
  ['/search', 'search', 'none'], ['/404', 'not_found', 'none'], ['/lp/mech-arena', 'landing', 'none'],
];
for (const [path, type, category] of scenarios) {
  const result = measurementContext(path);
  assert.equal(result.page_type, type, path);
  assert.equal(result.content_category, category, path);
  assert.ok(!JSON.stringify(result).includes('?'));
}
assert.equal(measurementContext('/guides/once-human-stardust').game_slug, 'once-human');
assert.equal(measurementContext('/unknown', { status: 404 }).page_type, 'not_found');
assert.equal(measurementContext('/guides/foo', { gameSlug: 'where-winds-meet' }).game_slug, 'where-winds-meet');

const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
const gatewayLoader=layout.split('<!-- Google Tag Manager (')[1].match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];
for(const {hostname,injected} of [{hostname:'nexrivium.com',injected:false},{hostname:'nexrivium.com',injected:true},{hostname:'localhost',injected:false}]){
  const loaded=[];
  const firstScript={parentNode:{insertBefore:script=>loaded.push(script.src)}};
  const gatewayWindow={location:{hostname},dataLayer:[{consent:'denied'}],google_tags_first_party:injected?['GTM-TRDBBK2X']:undefined};
  const gatewayDocument={getElementsByTagName:()=>[firstScript],createElement:()=>({setAttribute(){}}),querySelector:()=>({nonce:'test-nonce',getAttribute:()=>'test-nonce'})};
  vm.runInNewContext(gatewayLoader,{window:gatewayWindow,document:gatewayDocument,GTM_ID:'GTM-TRDBBK2X',Date});
  assert.equal(loaded.length,hostname==='localhost'||injected?0:1,'No extra Google loader or local measurement');
  if(loaded.length){const script=new URL(loaded[0],'https://nexrivium.com');assert.equal(script.origin,'https://nexrivium.com','Load GTM from first-party gateway');assert.equal(script.pathname,'/nxmetrics/gtm.js');assert.equal(script.searchParams.get('id'),'GTM-TRDBBK2X');assert.equal(gatewayWindow.dataLayer[0].consent,'denied');}
}
const clickCode = layout.split('<!-- DataLayer Page Initialization & Outbound Offer Click Listener (go2offer) -->')[1].match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];
const common = readFileSync('public/analytics/site.js', 'utf8');
function anchor(href, dataset = {}) {
  const attributes = { href, target: '_blank' };
  return {
    dataset, attributes, style: {}, classList: { add() {}, remove() {} },
    get href() { return new URL(attributes.href, 'https://nexrivium.com').href; },
    set href(value) { attributes.href = value; },
    get target() { return attributes.target; }, innerText: 'Play',
    getAttribute(key) { return attributes[key] || (key.startsWith('data-') ? dataset[key.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] : '') || ''; },
    setAttribute(key, value) { attributes[key] = value; },
    hasAttribute(key) { return key in attributes || key === 'data-offer-id' && !!dataset.offerId || key === 'data-tracking-slug' && !!dataset.trackingSlug || key === 'data-nx-landing-offer' && !!dataset.landing; },
    closest(selector) { return selector === 'a[href]' ? this : selector.startsWith('a[href*=') ? this : null; },
    contains(element) { return element === this; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 40 }; },
  };
}
const platforms = [
  ['Windows NT 10.0; Win64; x64', 0, 'windows', 'go2offer'],
  ['Macintosh; Intel Mac OS X 14_0', 0, 'mac', 'go2offer_mac'],
  ['Macintosh; Intel Mac OS X 10_15', 5, 'other', 'go2offer_other'],
  ['iPhone; CPU iPhone OS 18_0 like Mac OS X', 0, 'other', 'go2offer_other'],
  ['Linux; Android 14', 5, 'other', 'go2offer_other'],
  ['', 0, 'other', 'go2offer_other'],
];
let clickChecks = 0;
for (const [ua, touch, os] of platforms) for (const region of [true, false]) for (const consent of [null, 'granted', 'denied']) {
  const listeners = {}, google = [], data = [], storage = {}, meta = [], timers = [];
  const link = anchor('/neverness-to-everness/play?offer=20246', { offerId: '20246', trackingSlug: 'neverness-to-everness', placement: 'article_cta' });
  const page = measurementContext('/reviews/neverness-to-everness');
  const context = {
    hasGtm: true, isEUMarket: region, URL, Set, Map, Date, Math,
    navigator: { userAgent: ua, maxTouchPoints: touch },
    setTimeout(fn, delay) { timers.push({ fn, delay }); }, console: { log() {}, warn() {} },
    location: { href: 'https://nexrivium.com/reviews/neverness-to-everness?gclid=test-only&fbclid=fb-only&mgdid=mg-only&sub2=s2&sub3=s3&sub4=s4', origin: 'https://nexrivium.com', pathname: '/reviews/neverness-to-everness' },
    localStorage: { getItem: () => consent },
    sessionStorage: { getItem: key => storage[key] || null, setItem: (key, value) => storage[key] = value },
    document: { title: 'Review', readyState: 'complete', querySelectorAll: () => [link], addEventListener: (name, handler) => listeners[name] = handler },
    dataLayer: { push: event => data.push(event) },
    gtag: (...args) => google.push(args), nxMeasurement: { context: page }, nxOfferPlatforms: {'20246':'windows'},
    fbq: (...args) => meta.push(args),
    crypto: { randomUUID: () => '01234567-89ab-cdef-0123-456789abcdef' }, addEventListener() {},
  };
  context.window = context;
  vm.runInNewContext(clickCode, context);
  const event = { type: 'click', button: 0, target: { closest: () => link }, preventDefault() { throw Error('New-tab navigation blocked'); }, stopImmediatePropagation() {} };
  listeners.auxclick({ ...event, type: 'auxclick', button: 2 });
  assert.equal(google.length, 0);
  listeners.click(event);
  assert.equal(google.length, os==='windows'?1:0, `${os} ${region} ${consent}: eligible single GA4 sender`);
  if(os==='windows'){
    assert.equal(google[0][1], 'go2offer');
    assert.equal(google[0][2].device_os, os);
    assert.equal(google[0][2].page_type, 'article');
  }
  const expectMeta = os === 'windows' && consent === 'granted';
  assert.equal(meta.length, expectMeta ? 1 : 0, `${os} ${region} ${consent}: Meta Pixel fires from nonce-authorized layout only with granted consent on eligible desktop`);
  assert.equal(data.filter(e => e.event === 'go2offer').length, os==='windows'?1:0);
  assert.equal(data.filter(e => e.event === 'go2offer_all').length, 0, 'Windows-only offer does not emit global conversion');
  const expectAttribution = consent==='granted'||!region&&consent===null;
  for(const key of ['gclid','fbclid','mgdid','sub2','sub3','sub4']) {
    assert.equal(new URL(link.href).searchParams.has(key), expectAttribution && key!=='gclid', `${os} ${region} ${consent}: ${key}`);
  }
  assert.equal(new URL(link.href).pathname, '/neverness-to-everness/play');
  const clickId = new URL(link.href).searchParams.get('nx_click_id');
  assert.ok(clickId);
  if (expectMeta) {
    assert.equal(meta[0][3].eventID, clickId, 'Meta eventID matches click_id for CAPI dedupe');
    assert.equal(context.__sentMetaEvents[clickId], true, 'Meta dedupe map blocks duplicate GTM tag firing');
  }
  timers.filter(t => t.delay === 250).forEach(t => t.fn());
  assert.equal(new URL(link.href).searchParams.has('nx_click_id'), false, 'nx_click_id is cleared from DOM href after navigation dispatch');
  clickChecks++;
}


// Real page scripts must replace acquisition IDs on a new campaign entry.
function campaignNavigation(query, storage, consent='granted') {
  const listeners={}, events=[];
  const link=anchor('/neverness-to-everness/play?offer=20246&gclid=old-dom-id',{offerId:'20246',trackingSlug:'neverness-to-everness',placement:'article_cta'});
  const context={hasGtm:true,isEUMarket:false,URL,Set,Map,Date,Math,console:{log(){},warn(){}},
    location:{href:'https://nexrivium.com/en/reviews/nte'+query,origin:'https://nexrivium.com',pathname:'/en/reviews/nte'},
    navigator:{userAgent:'Mozilla/5.0 Windows NT 10.0',maxTouchPoints:0},
    localStorage:{getItem:()=>consent},sessionStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
    document:{title:'Guide',readyState:'complete',querySelectorAll:()=>[link],addEventListener:(k,fn)=>listeners[k]=fn},
    dataLayer:events,nxOfferPlatforms:{'20246':'windows'},setTimeout(){},addEventListener(){}};
  context.window=context;vm.runInNewContext(clickCode,context);
  listeners.click({type:'click',button:0,target:{closest:()=>link},preventDefault(){},stopImmediatePropagation(){}});
  return {url:new URL(link.href),event:events.find(e=>e.event==='go2offer')};
}
{
  const storage=new Map([['nx-attribution',JSON.stringify({gclid:'old-google',utm_source:'google',utm_medium:'cpc'})]]);
  let visit=campaignNavigation('?utm_source=mgid&utm_medium=native&utm_campaign=mgid-camp&mgdid=mg-click',storage);
  assert.equal(visit.url.searchParams.get('gclid'),null);
  assert.equal(visit.url.searchParams.get('mgdid'),'mg-click');
  assert.equal(visit.event.traffic_source,'mgid');
  assert.equal(visit.event.campaign_id,'mgid-camp');
  visit=campaignNavigation('',storage);
  assert.equal(visit.event.traffic_source,'mgid','Internal navigation retains the current acquisition');
  visit=campaignNavigation('?utm_source=google&utm_medium=cpc&gclid=new-google&utm_campaign=google-camp',storage);
  assert.equal(visit.url.searchParams.get('mgdid'),null);
  assert.equal(visit.url.searchParams.get('gclid'),'new-google');
  assert.equal(visit.event.traffic_source,'google_ads');
  visit=campaignNavigation('?utm_source=newsletter&utm_campaign=editorial',storage);
  assert.equal(visit.url.searchParams.get('gclid'),null);
  assert.equal(visit.event.traffic_source,'blog');
  visit=campaignNavigation('',new Map());
  assert.equal(visit.event.traffic_source,'blog');
  visit=campaignNavigation('?utm_source=mgid&mgdid=denied-click',storage,'denied');
  assert.equal(visit.url.searchParams.get('mgdid'),null);
  assert.equal(visit.event.traffic_source,'unattributed','Denied attribution is not incorrectly assigned to blog');
}

function environment({ landing = false, enabled = true } = {}) {
  const listeners = {}, commands = [], timers = new Map();
  let clock = 0, intersection, mutation;
  const article = { getBoundingClientRect: () => ({ top: -50, height: 600 }) };
  const link = anchor('/nte/play?offer=20246', { trackingSlug: 'nte', offerId: '20246', placement: 'hero' });
  const document = {
    readyState: 'complete', visibilityState: 'visible', body: {},
    addEventListener: (name, fn) => (listeners[name] ||= []).push(fn),
    querySelectorAll: () => [link],
    querySelector: selector => selector.includes('data-reading-content') ? article : null,
    elementFromPoint: () => link,
  };
  const context = { URL, Set, Map, WeakMap, WeakSet, Date, Math,
    document, navigator: { userAgent: 'Windows NT 10.0', maxTouchPoints: 0 },
    location: { origin: 'https://nexrivium.com', pathname: '/guides/foo', href: 'https://nexrivium.com/guides/foo' },
    innerHeight: 600, performance: { now: () => clock },
    nxMeasurement: { enabled, landing, context: measurementContext('/guides/foo') },
    dataLayer: { push: command => commands.push(Array.from(command)) },
    setTimeout(fn) { const id = timers.size + 1; timers.set(id, fn); return id; },
    clearTimeout(id) { timers.delete(id); },
    IntersectionObserver: class { constructor(fn) { intersection = fn; } observe() {} },
    MutationObserver: class { constructor(fn) { mutation = fn; } observe() {} },
  };
  context.window = context;
  function fire(name, event) { for (const handler of listeners[name] || []) handler(event); }
  function flush() { const pending = [...timers.values()]; timers.clear(); pending.forEach(fn => fn()); }
  return { context, document, link, commands, fire, flush, tick: ms => clock += ms,
    observe: entries => intersection(entries), mutate: nodes => mutation([{ addedNodes: nodes }]) };
}
const env = environment();
vm.runInNewContext(common, env.context);
vm.runInNewContext(common, env.context); // Even accidental duplicate includes must be harmless.
assert.equal(env.commands.length, 0, 'No extra page_view');
const event = link => ({ type: 'click', button: 0, target: link, defaultPrevented: false });
env.fire('click', event(env.link));
assert.equal(env.commands.length, 0, 'Shared layer never duplicates BaseLayout offer click');
const internal = anchor('/hardware?gclid=never-send&email=private@example.com');
env.fire('click', event(internal));
env.fire('click', event(internal));
assert.equal(env.commands.length, 1);
assert.equal(env.commands[0][1], 'internal_link_click');
assert.equal(env.commands[0][2].destination_path, '/hardware');
assert.ok(!JSON.stringify(env.commands).includes('private@example.com'));
const official = anchor('https://store.steampowered.com/app/123?email=private@example.com');
env.fire('click', event(official));
assert.equal(env.commands.at(-1)[1], 'official_game_click');
assert.equal(env.commands.at(-1)[2].destination_host, 'store.steampowered.com');
assert.ok(!JSON.stringify(env.commands).includes('private@example.com'));
env.observe([{ target: env.link, isIntersecting: true, intersectionRatio: 1 }]);
env.flush();
assert.equal(env.commands.at(-1)[1], 'offer_cta_view');
const count = env.commands.length;
env.observe([{ target: env.link, isIntersecting: true, intersectionRatio: 1 }]);
env.flush();
assert.equal(env.commands.length, count, 'CTA view once per element, including re-observation');
env.fire('nx-search-results', { detail: { count: 4, query: 'private@example.com', category: 'hardware' } });
assert.equal(env.commands.at(-1)[1], 'site_search_results');
assert.ok(!JSON.stringify(env.commands).includes('private@example.com'));
env.document.visibilityState = 'hidden';
env.fire('visibilitychange');
env.tick(20000);
env.document.visibilityState = 'visible';
env.fire('visibilitychange');
env.fire('scroll');
assert.ok(!env.commands.some(c => c[1] === 'article_read_progress'), 'Hidden time is not reading');
env.tick(11000);
env.fire('scroll'); env.fire('scroll');
assert.equal(env.commands.filter(c => c[1] === 'article_read_progress').length, 2, '50/90 once after visible time');
const disabled = environment({ enabled: false });
vm.runInNewContext(common, disabled.context);
disabled.fire('click', event(anchor('/hardware')));
assert.equal(disabled.commands.length, 0);
const landing = environment({ landing: true });
vm.runInNewContext(common, landing.context);
const unresolved = anchor('#go2offer#', { landing: true });
landing.fire('click', event(unresolved));
assert.equal(landing.commands.length, 0, 'Unresolved tracker macro is not a conversion');
const resolved = anchor('https://afb.nexrivium.com/click/123', { landing: true });
landing.fire('click', { ...event(resolved), defaultPrevented: true });
assert.equal(landing.commands.length, 1);
assert.equal(landing.commands[0][1], 'go2offer');

const bootstrap = readFileSync('public/analytics/landing.js', 'utf8');
for (const consent of [null, 'denied', 'granted']) {
  const commands = [], scripts = [];
  const sandbox = {
    location: { hostname: 'nexrivium.com' }, Date,
    document: { currentScript: { dataset: { gameSlug: 'mech-arena' } }, documentElement: { lang: 'en' },
      createElement: () => ({}), head: { appendChild: el => scripts.push(el.src) } },
    localStorage: { getItem: () => consent }, dataLayer: { push: args => commands.push(Array.from(args)) },
  };
  sandbox.window = sandbox;
  vm.runInNewContext(bootstrap, sandbox); vm.runInNewContext(bootstrap, sandbox);
  assert.equal(commands[0][0], 'consent');
  assert.equal(commands[0][2].analytics_storage, consent === 'granted' ? 'granted' : 'denied');
  assert.equal(commands.filter(args => args[0] === 'config').length, 1, 'Single static page_view owner');
  assert.equal(scripts.length, 2, 'One Google library and one shared runtime');
  assert.ok(!scripts.some(src => src.includes('gtm.js') || src.includes('facebook')));
}
for (const file of ['mech-arena/index.html','nte-reward/index.html','arknights-endfield/index.html','arknights-endfield/v2/index.html'])
  assert.ok(existsSync('archive/legacy-landing-pages-20261029/'+file),'Preserve separate LP assets in archive without bundling into blog');
assert.ok(!existsSync('public/lp'),'Separate LP project must not be bundled in public/lp');
assert.ok(!existsSync('src/pages/lp/[...slug].ts'),'Separate LP project must not be redirected into the blog');

assert.ok(layout.indexOf("setContext('set', pageMeasurement)") < layout.indexOf('<!-- Google Tag Manager ('));
assert.ok(!layout.includes('<CampaignCtaAnalytics'), 'Old campaign-only observer is not mounted');
assert.equal((layout.match(/window\.gtag\('event', 'go2offer'/g) || []).length, 1);
assert.ok(layout.includes('Astro.response.status !== 404 && <link rel="canonical"'), '404 responses omit canonical link');
assert.ok(layout.includes("'image/jpeg'") && layout.includes("'image/png'") && layout.includes("'image/avif'"), 'LCP preload deduces image MIME type');

// P2-2: page_meta.page_location strips search query on search pages
{
  const data = [];
  const searchCtx = {
    hasGtm: true, isEUMarket: false, URL, Set, Map, Date, Math,
    navigator: { userAgent: 'Windows NT 10.0', maxTouchPoints: 0 },
    setTimeout() {}, console: { log() {}, warn() {} },
    location: { href: 'https://nexrivium.com/search?q=secret+query', origin: 'https://nexrivium.com', pathname: '/search' },
    localStorage: { getItem: () => 'granted' },
    sessionStorage: { getItem: () => null, setItem() {} },
    document: { title: 'Search', readyState: 'complete', querySelectorAll: () => [], addEventListener() {} },
    dataLayer: { push: event => data.push(event) },
    nxMeasurement: { context: measurementContext('/search') }, nxOfferPlatforms: {},
    crypto: { randomUUID: () => '01234567-89ab-cdef-0123-456789abcdef' }, addEventListener() {},
  };
  searchCtx.window = searchCtx;
  vm.runInNewContext(clickCode, searchCtx);
  const pageMeta = data.find(e => e.event === 'page_meta');
  assert.equal(pageMeta.page_location, 'https://nexrivium.com/search');
}

// Verify CSP-nonced optional marketing loaders respect rp-consent, carry nonce, sync Clarity, and re-grant after revoke
const contextSyncCode = layout.split('<!-- Context is queued before Google configuration')[1].match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];
const optionalLoaderCode = layout.split('<!-- CSP-Nonced Optional Marketing Loaders (Clarity, Meta Pixel, MGID) -->')[1].match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];
for (const consent of [null, 'denied', 'granted']) {
  const injectedScripts = [];
  const listeners = {};
  const ctx = {
    location: { hostname: 'nexrivium.com' },
    localStorage: { getItem: () => consent },
    document: {
      querySelector: sel => sel === 'script[nonce]' ? { nonce: 'csp-nonce-123', getAttribute: () => 'csp-nonce-123' } : injectedScripts.find(s => sel.includes(s.src)) || null,
      createElement: () => ({ attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }),
      getElementsByTagName: () => [{ parentNode: { insertBefore: el => injectedScripts.push(el) } }],
      head: { appendChild: el => injectedScripts.push(el) },
    },
    addEventListener: (name, fn) => { listeners[name] = fn; },
  };
  ctx.window = ctx;
  vm.runInNewContext(optionalLoaderCode, ctx);
  if (consent !== 'granted') {
    assert.equal(injectedScripts.length, 0, `Optional marketing scripts must not load when consent=${consent}`);
  } else {
    assert.equal(injectedScripts.length, 3, 'Clarity, Meta Pixel, and MGID load with granted consent');
    for (const s of injectedScripts) assert.equal(s.attrs.nonce, 'csp-nonce-123', 'Dynamic scripts inherit CSP nonce');
    // Idempotent on duplicate event
    listeners['rp-consent-updated']({ detail: 'granted' });
    assert.equal(injectedScripts.length, 3, 'Optional marketing scripts never double-inject');
  }
}

// P3-1: syncClarity runs at the end of bootOptionalTrackers, and consent grant after revoke updates fbq + clarity
{
  const injectedScripts = [];
  const listeners = {};
  const clarityCalls = [];
  const fbqCalls = [];
  const ctx = {
    pageMeasurement: measurementContext('/guides/once-human-stardust'),
    ga4Id: 'G-NY73X4NS13',
    measurementEnabled: true,
    offerPlatforms: {},
    dataLayer: [],
    location: { hostname: 'nexrivium.com', origin: 'https://nexrivium.com', pathname: '/guides/once-human-stardust' },
    localStorage: { getItem: () => 'denied' },
    setTimeout() {},
    document: {
      querySelector: sel => sel === 'script[nonce]' ? { nonce: 'csp-nonce-123', getAttribute: () => 'csp-nonce-123' } : injectedScripts.find(s => sel.includes(s.src)) || null,
      createElement: () => ({ attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }),
      getElementsByTagName: () => [{ parentNode: { insertBefore: el => injectedScripts.push(el) } }],
      head: { appendChild: el => injectedScripts.push(el) },
    },
    addEventListener: (name, fn) => { (listeners[name] ||= []).push(fn); },
  };
  ctx.window = ctx;
  vm.runInNewContext(contextSyncCode, ctx);
  assert.equal(typeof ctx.nxSyncClarity, 'function');
  vm.runInNewContext(optionalLoaderCode, ctx);
  assert.equal(injectedScripts.length, 0);

  // Transition denied -> granted: boots optional trackers and syncs Clarity metadata
  ctx.localStorage = { getItem: () => 'granted' };
  for (const fn of listeners['rp-consent-updated']) fn({ detail: 'granted' });
  assert.equal(injectedScripts.length, 3);
  assert.ok(ctx.clarity.q.some(args => args[0] === 'set' && args[1] === 'page_type' && args[2] === 'article'));
  assert.ok(ctx.clarity.q.some(args => args[0] === 'set' && args[1] === 'game_slug' && args[2] === 'once-human'));

  // Replace stubs with spies to test revoke -> re-grant when trackersLoaded is already true
  ctx.clarity = (...args) => clarityCalls.push(args);
  ctx.fbq = (...args) => fbqCalls.push(args);
  for (const fn of listeners['rp-consent-updated']) fn({ detail: 'denied' });
  assert.deepEqual(fbqCalls.at(-1), ['consent', 'revoke']);
  assert.deepEqual(clarityCalls.at(-1), ['consent', false]);
  for (const fn of listeners['rp-consent-updated']) fn({ detail: 'granted' });
  assert.deepEqual(fbqCalls.at(-1), ['consent', 'grant']);
  assert.deepEqual(clarityCalls.at(-1), ['consent', true]);
  assert.equal(injectedScripts.length, 3);
}

// P3-2: docs/site-measurement.md documents the actual go2offer / go2offer_all / offer_click_ineligible contract
const measurementDoc = readFileSync('docs/site-measurement.md', 'utf8');
assert.ok(measurementDoc.includes('go2offer_all') && measurementDoc.includes('offer_click_ineligible'));
assert.ok(!measurementDoc.includes('go2offer_mac') && !measurementDoc.includes('go2offer_other'));

console.log(`PASS: ${scenarios.length} page classifications, ${clickChecks} OS/region/consent click cases, single sender, CTA visibility, official/internal links, search privacy, active reading, static LP macros, CSP-nonced optional loaders. No network.`);
