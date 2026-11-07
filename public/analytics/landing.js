/* First-party static landing pages have no Astro layout or GTM container. */
(function () {
  'use strict';
  if (location.hostname !== 'nexrivium.com' || window.nxMeasurement) return;
  var script = document.currentScript;
  var game = script && script.dataset.gameSlug || 'none';
  var measurementId = 'G-NY73X4NS13';
  window.nxMeasurement = { enabled: true, landing: true, measurementId: measurementId, context: {
    page_type: 'landing', content_category: 'guides', game_slug: game,
    content_language: document.documentElement.lang || 'en', measurement_version: '2026-10-26'
  } };
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  var consent = 'denied';
  try { if (localStorage.getItem('rp-consent') === 'granted') consent = 'granted'; } catch (_) {}
  // No country signal in static HTML: use the restricted default until a saved choice exists.
  window.gtag('consent', 'default', { analytics_storage: consent, ad_storage: consent,
    ad_user_data: consent, ad_personalization: consent, wait_for_update: 500 });
  window.gtag('set', 'ads_data_redaction', true);
  window.gtag('set', window.nxMeasurement.context);
  window.gtag('js', new Date());
  window.gtag('config', measurementId);
  var google = document.createElement('script');
  google.async = true;
  google.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.appendChild(google);
  var shared = document.createElement('script');
  shared.src = '/analytics/site.js';
  document.head.appendChild(shared);
})();
