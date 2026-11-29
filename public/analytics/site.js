/* One shared GA4 measurement layer. No cookies, storage or partner requests. */
(function () {
  'use strict';
  if (window.__nxSiteMeasurement) return;
  window.__nxSiteMeasurement = true;
  var config = window.nxMeasurement || {};
  var context = config.context || {};
  var selector = 'a[data-offer-id],a[data-tracking-slug],a[href*="/play"],a[href*="afb.nexrivium.com"],a[href*="afb.nexirivium.com"],a[data-nx-landing-offer]';
  function deviceOs() {
    var ua = navigator.userAgent || '';
    if (/android|iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'other';
    if (/windows|win32|win64/i.test(ua)) return 'windows';
    return /macintosh|mac os x/i.test(ua) ? 'mac' : 'other';
  }
  function send(name, parameters) {
    if (!config.enabled) return;
    try {
      window.dataLayer = window.dataLayer || [];
      var payload = Object.assign({}, context, { device_os: deviceOs(), transport_type: 'beacon' }, parameters);
      if (config.measurementId) payload.send_to = config.measurementId;
      // Use the existing Google configuration and Consent Mode. No second page_view.
      function gtag() { window.dataLayer.push(arguments); }
      gtag('event', name, payload);
    } catch (_) { /* Analytics must never interrupt navigation. */ }
  }
  function urlFor(link) {
    try { var url = new URL(link.href, location.origin); return /^https?:$/.test(url.protocol) ? url : null; }
    catch (_) { return null; }
  }
  function offer(link) {
    var url = urlFor(link);
    if (config.landing && link.hasAttribute('data-nx-landing-offer')) {
      return !!url && !/#go2offer#/i.test(link.getAttribute('href') || '') && url.href !== location.href;
    }
    return !!url && (/^\/[a-z0-9-]+\/play\/?$/i.test(url.pathname) && url.origin === location.origin
      || /^(afb\.nexrivium\.com|afb\.nexirivium\.com)$/.test(url.hostname));
  }
  function placement(link) {
    if (link.dataset.placement) return link.dataset.placement;
    var url = urlFor(link);
    if (url && url.searchParams.get('placement')) return url.searchParams.get('placement').slice(0, 80);
    if (link.closest('dialog,[role="dialog"],.sponsored-popup')) return 'popup';
    if (link.closest('.sponsored-banner-slot')) return 'sponsored_banner';
    if (link.closest('.article-related')) return 'related';
    if (link.closest('.toc,.contents')) return 'toc';
    if (link.closest('.search-result-item') || context.page_type === 'search' && link.closest('.listing-grid')) return 'search_results';
    if (link.closest('header.site-header')) return 'header';
    if (link.closest('footer')) return 'footer';
    if (link.closest('.breadcrumb')) return 'breadcrumb';
    if (link.closest('.trending')) return 'trending';
    return 'content';
  }
  function offerFields(link) {
    var url = urlFor(link);
    return { offer_slug: link.dataset.trackingSlug || (config.landing && context.game_slug) || (url && url.pathname.split('/')[1]) || 'unknown',
      offer_id: link.dataset.offerId || (url && url.searchParams.get('offer')) || 'unknown', placement: placement(link) };
  }
  function officialHost(host) {
    return ['oncehuman.game','wherewindsmeetgame.com','endfield.gryphline.com','gryphline.com',
      'nte.perfectworld.com','mecharena.com','raidshadowlegends.com','playstartrekfleetcommand.com',
      'genshin.hoyoverse.com','plarium.com','37games.com','store.steampowered.com','store.epicgames.com',
      'enlisted.net','foundation.game','aniimo.com','nikke-en.com','warthunder.com','kurogames.com','hoyoverse.com'].some(function (domain) {
        return host === domain || host.endsWith('.' + domain);
      });
  }
  var lastClick = new WeakMap();
  function click(event) {
    if ((!config.landing && event.defaultPrevented) || (event.type === 'auxclick' && event.button !== 1) || (event.type === 'click' && event.button > 0)) return;
    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return;
    var url = urlFor(link);
    if (!url) return;
    var now = Date.now();
    if (now - (lastClick.get(link) || 0) < 800) return;
    lastClick.set(link, now);
    // BaseLayout owns affiliate clicks. This layer must not emit another go2offer.
    if (offer(link)) {
      // Static LPs do not load GTM/Ads; only they need a GA4 click sender here.
      if (config.landing) send('go2offer', Object.assign({ link_type: 'partner_offer' }, offerFields(link)));
      return;
    }
    if (config.landing && link.hasAttribute('data-nx-landing-offer')) return;
    if (url.origin === location.origin) {
      if (/^\/(api|admin|media)(\/|$)/.test(url.pathname)) return;
      if (url.pathname === location.pathname && !url.hash) return;
      send('internal_link_click', { destination_path: url.pathname, placement: placement(link), link_type: 'internal' });
    } else if (officialHost(url.hostname)) {
      send('official_game_click', { destination_host: url.hostname, placement: placement(link), link_type: 'official' });
    }
  }
  function start() {
    document.addEventListener('click', click);
    document.addEventListener('auxclick', click);
    var seen = new WeakSet(), visible = new Set(), timers = new Map();
    function cancel(link) { clearTimeout(timers.get(link)); timers.delete(link); }
    function schedule(link) {
      cancel(link);
      if (seen.has(link) || !visible.has(link) || document.visibilityState !== 'visible') return;
      timers.set(link, setTimeout(function () {
        timers.delete(link);
        if (seen.has(link) || !visible.has(link) || document.visibilityState !== 'visible') return;
        var rect = link.getBoundingClientRect();
        var top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        if (!top || !(top === link || link.contains(top))) return;
        seen.add(link);
        send('offer_cta_view', offerFields(link));
      }, 1000));
    }
    if (window.IntersectionObserver) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) { visible.add(entry.target); schedule(entry.target); }
          else { visible.delete(entry.target); cancel(entry.target); }
        });
      }, { threshold: [0, 0.5] });
      function discover(root) {
        root.querySelectorAll(selector).forEach(function (link) { if (offer(link)) observer.observe(link); });
      }
      discover(document);
      // Popups/creative blocks can be inserted after initial render.
      if (window.MutationObserver) new MutationObserver(function (changes) {
        changes.forEach(function (change) { change.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (node.matches(selector) && offer(node)) observer.observe(node);
          discover(node);
        }); });
      }).observe(document.body, { childList: true, subtree: true });
      document.addEventListener('visibilitychange', function () { visible.forEach(schedule); });
    }
    // Read progress belongs to article content, not header, footer or a tall popup.
    var article = document.querySelector('[data-reading-content],.article-body,.prose,main article');
    var milestones = new Set();
    if (article && ['article','installation_guide','editorial'].includes(context.page_type)) {
      var activeTime = 0, visibleSince = document.visibilityState === 'visible' ? performance.now() : null;
      document.addEventListener('visibilitychange', function () {
        if (visibleSince !== null) activeTime += performance.now() - visibleSince;
        visibleSince = document.visibilityState === 'visible' ? performance.now() : null;
      });
      function progress() {
        var elapsed = activeTime + (visibleSince === null ? 0 : performance.now() - visibleSince);
        if (document.visibilityState !== 'visible' || elapsed < 10000) return;
        var rect = article.getBoundingClientRect();
        var depth = Math.max(0, Math.min(100, (innerHeight - rect.top) / Math.max(rect.height, 1) * 100));
        [50,90].forEach(function (percent) {
          if (depth >= percent && !milestones.has(percent)) {
            milestones.add(percent); send('article_read_progress', { percent_scrolled: percent });
          }
        });
      }
      document.addEventListener('scroll', progress, { passive: true });
      setTimeout(progress, 10000);
    }
    document.addEventListener('nx-search-results', function (event) {
      var detail = event.detail || {};
      // Never send raw free-text search input, which can contain personal data.
      send('site_search_results', { result_count: Math.max(0, Math.min(1000, Number(detail.count) || 0)),
        search_surface: detail.surface === 'page' ? 'page' : 'modal',
        search_category: ['guides','hardware','reviews','news'].includes(detail.category) ? detail.category : 'all' });
    });
    document.addEventListener('nx-search-open', function () { send('site_search_open', { search_surface: 'modal' }); });
    var results = document.querySelector('[data-search-result-count]');
    if (results) document.dispatchEvent(new CustomEvent('nx-search-results', { detail: {count: results.dataset.searchResultCount, surface: 'page'} }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
