import { defineMiddleware } from 'astro:middleware';
import { commercialRel, isCommercialLink } from './lib/commercial-links';
import { secureResponse } from './lib/server/response-security';
import { env } from 'cloudflare:workers';
import { loadAfboosterOffers, selectOffer } from './lib/offer-geo';
import { decodeHTMLAttribute } from 'entities';
import {visitorLanguage,regionalArticleRedirect,registerRegionalInterface,pageLanguageFromPath} from './lib/regional-editions';

// Fast bot filter: Block malicious/unauthorized scrapers and zero-UA bots immediately to save CPU and Worker limits
export const onRequest = defineMiddleware(async (context, next) => {
  const url = context.url;
  const userAgent = context.request.headers.get('user-agent')?.trim() || '';
  const host = (context.request.headers.get('host') || url.hostname).split(':')[0].toLowerCase();
  const forwardedProto = (context.request.headers.get('x-forwarded-proto') || url.protocol.replace(':', '')).toLowerCase();

  // Host and scheme canonicalization before any HTML work (SEO actions 1–2).
  const localPreview = url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]';
  if (!localPreview && (host === 'www.nexrivium.com' || forwardedProto === 'http')) {
    const canonical = new URL(url.href);
    canonical.protocol = 'https:';
    canonical.hostname = 'nexrivium.com';
    canonical.port = '';
    return new Response(null, {
      status: 301,
      headers: { Location: canonical.href, 'Cache-Control': 'public, max-age=86400' },
    });
  }

  // 1. Block requests with empty User-Agent (vulnerability scanners / scrapers) except S2S postbacks
  if (!userAgent && !url.pathname.startsWith('/api/postback/')) {
    return new Response('Access denied: User-Agent header is required.', { status: 403 });
  }

  // 2. Block aggressive scrapers that burn quota without respecting robots.txt
  if (/bytespider|ccbot|mj12bot|dotbot|petalbot/i.test(userAgent)) {
    return new Response('Access denied: Automated scraper blocked.', {
      status: 403,
      headers: { 'Cache-Control': 'public, max-age=86400' }
    });
  }

  const country = (context.request.headers.get('cf-ipcountry') || (context.request as any).cf?.country || 'XX').toUpperCase();
  const language=visitorLanguage(country);
  // Chrome follows the page URL language; country only drives offers / optional legacy redirects.
  const interfaceLanguage=pageLanguageFromPath(url.pathname);
  if(!url.pathname.startsWith('/api/')&&!url.pathname.startsWith('/admin')){
    const redirect=await regionalArticleRedirect(context.request,(env as any).DB,language);
    if(redirect)return redirect;
  }
  const rawResponse=await next();
  const publicHtml = !url.pathname.startsWith('/api/') && !url.pathname.startsWith('/admin')
    && !url.pathname.startsWith('/nxmetrics/') && rawResponse.headers.get('content-type')?.includes('text/html');
  // A fresh nonce per private HTML response authorizes server-rendered scripts.
  // Measurement proxy responses must retain their own transport policy.
  const nonce = publicHtml ? Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('') : undefined;
  const response = secureResponse(rawResponse, url, nonce);
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin')
      || !response.headers.get('content-type')?.includes('text/html') || !response.body) {
    return response;
  }

  // Every HTML page includes country-specific consent, even without GEO offers.
  response.headers.set('Cache-Control', 'private, no-store');
  const offers = await loadAfboosterOffers((env as any).DB, context.locals);

  // Stream the public HTML once: regional interface chrome + CSP nonce + commercial link qualification.
  const rewriter = registerRegionalInterface(new HTMLRewriter(), interfaceLanguage, url.pathname === '/');
  return rewriter.on('script', {
    element(element) { if (nonce) element.setAttribute('nonce', nonce); },
  }).on('a[href]', {
    element(element) {
      const href = element.getAttribute('href') || '';
      let destination: URL;
      try { destination = new URL(decodeHTMLAttribute(href), url); } catch { return; }
      const play = destination.origin === url.origin && destination.pathname.match(/^\/([a-z0-9-]+)\/play\/?$/);
      if (play) {
        const offer = selectOffer(offers, play[1], country, destination.searchParams.get('offer'));
        if (!offer) { element.remove(); return; }
        const id = String(offer.offerId || offer.id);
        destination.searchParams.set('offer', id);
        element.setAttribute('href', destination.pathname + destination.search);
        element.setAttribute('data-offer-id', id);
      }
      if (isCommercialLink(element.getAttribute('href') || '', url.href)
          || element.hasAttribute('data-offer-id') || element.hasAttribute('data-tracking-slug')) {
        element.setAttribute('rel', commercialRel(element.getAttribute('rel')));
      }
    },
  }).transform(response);
});
