import { defineMiddleware } from 'astro:middleware';
import { commercialRel, isCommercialLink } from './lib/commercial-links';
import { secureResponse } from './lib/server/response-security';
import {
  buildCachedHtmlHitResponse,
  buildHtmlEdgeCacheKey,
  getEdgeHtmlCache,
  isCacheableHtmlPath,
  registerMediaCdnRewriter,
  rewriteLinkHeaderMediaToCdn,
  storeHtmlInEdgeCache,
} from './lib/server/edge-cache';
import { env } from 'cloudflare:workers';
import { loadAfboosterOffers, offerGameSlug, selectOffer } from './lib/offer-geo';
import { decodeHTMLAttribute } from 'entities';
import { isKnownAutomatedVisitor } from './lib/automated-visitor';
import { isNonDefaultLocale, parseAcceptLanguage, readLocaleCookie, siteLanguageFromPath } from './lib/locales';
import { visitorLanguage, regionalArticleRedirect, registerRegionalInterface } from './lib/regional-editions';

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
      headers: { 'Cache-Control': 'public, max-age=86400' },
    });
  }

  // Choice A: Auto-redirect human browsers on `/` based on nx_lang cookie or Accept-Language; never redirect bots.
  if (
    url.pathname === '/' &&
    (context.request.method === 'GET' || context.request.method === 'HEAD') &&
    !isKnownAutomatedVisitor(context.request)
  ) {
    const cookieLang = readLocaleCookie(context.request.headers.get('cookie'));
    if (cookieLang !== 'en') {
      const target = cookieLang || parseAcceptLanguage(context.request.headers.get('accept-language'));
      if (target && isNonDefaultLocale(target)) {
        const dest = new URL(`/${target}${url.search}`, url.origin).href;
        return new Response(null, {
          status: 302,
          headers: {
            Location: dest,
            'Cache-Control': 'private, no-store',
            Vary: 'Accept-Language, Cookie, User-Agent',
          },
        });
      }
    }
  }

  const country = (context.request.headers.get('cf-ipcountry') || (context.request as any).cf?.country || 'XX').toUpperCase();
  const isBotVisitor = isKnownAutomatedVisitor(context.request);
  const language = visitorLanguage(country);
  // Chrome follows the page URL language (localized homes, hubs, or articles).
  const interfaceLanguage = siteLanguageFromPath(url.pathname);
  if (!url.pathname.startsWith('/api/') && !url.pathname.startsWith('/admin')) {
    const redirect = await regionalArticleRedirect(context.request, (env as any).DB, language);
    if (redirect) return redirect;
  }

  const edgeCache = getEdgeHtmlCache();
  const canUseEdgeCache = !!edgeCache && isCacheableHtmlPath(url, context.request);
  const edgeCacheKey = canUseEdgeCache ? buildHtmlEdgeCacheKey(url, country, isBotVisitor) : null;
  if (edgeCache && edgeCacheKey) {
    try {
      const cachedHtml = await edgeCache.match(edgeCacheKey);
      if (cachedHtml && cachedHtml.status === 200 && cachedHtml.body) {
        const freshNonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
          byte.toString(16).padStart(2, '0'),
        ).join('');
        return buildCachedHtmlHitResponse(cachedHtml, url, freshNonce);
      }
    } catch {
      // Cache lookup errors fall through cleanly to live SSR.
    }
  }

  const rawResponse = await next();
  const publicHtml =
    !url.pathname.startsWith('/api/') &&
    !url.pathname.startsWith('/admin') &&
    !url.pathname.startsWith('/nxmetrics/') &&
    rawResponse.headers.get('content-type')?.includes('text/html');
  // A fresh nonce per private HTML response authorizes server-rendered scripts.
  // Measurement proxy responses must retain their own transport policy.
  const nonce = publicHtml
    ? Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
    : undefined;
  const response = secureResponse(rawResponse, url, nonce);
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/admin') ||
    url.pathname.startsWith('/lp/') ||
    !response.headers.get('content-type')?.includes('text/html') ||
    !response.body
  ) {
    return response;
  }

  // Every HTML page includes country-specific consent, even without GEO offers.
  response.headers.set('Cache-Control', 'private, no-store');
  if (url.pathname === '/') {
    response.headers.set('Vary', 'Accept-Language, Cookie, User-Agent');
  }
  if (!localPreview) {
    const updatedLink = rewriteLinkHeaderMediaToCdn(response.headers.get('Link'));
    if (updatedLink) response.headers.set('Link', updatedLink);
  }
  if (edgeCache && edgeCacheKey && response.status === 200) {
    response.headers.set('X-Edge-Cache', 'MISS');
  }
  const offers = await loadAfboosterOffers((env as any).DB, context.locals);

  // Stream the public HTML once: regional interface chrome + R2 media CDN offload + CSP nonce + commercial link qualification.
  const trimmedPath = url.pathname.replace(/\/+$/, '') || '/';
  const isLocalizedHome = trimmedPath === '/' || isNonDefaultLocale(trimmedPath.slice(1));
  let rewriter = registerRegionalInterface(new HTMLRewriter(), interfaceLanguage, isLocalizedHome);
  if (!localPreview) {
    rewriter = registerMediaCdnRewriter(rewriter);
  }
  const transformed = rewriter
    .on('script', {
      element(element) {
        if (nonce) element.setAttribute('nonce', nonce);
      },
    })
    .on('a[href]', {
      element(element) {
        const href = element.getAttribute('href') || '';
        let destination: URL;
        try {
          destination = new URL(decodeHTMLAttribute(href), url);
        } catch {
          return;
        }
        const isAfboosterLink = destination.hostname === 'afb.nexrivium.com' || destination.hostname === 'afb.nexirivium.com';
        if (isAfboosterLink) {
          const requestedId = element.getAttribute('data-offer-id') || destination.searchParams.get('offer');
          let resolvedSlug = element.getAttribute('data-tracking-slug') || (requestedId ? offerGameSlug({ offerId: requestedId }) : '');
          if (!resolvedSlug) {
            const matchedOffer = offers.find((o: { trackingLink?: string; offerId?: string | number; id?: string | number }) => {
              if (!o.trackingLink) return false;
              try {
                return new URL(o.trackingLink).pathname === destination.pathname;
              } catch {
                return false;
              }
            });
            if (matchedOffer) resolvedSlug = offerGameSlug(matchedOffer);
          }
          const offer = resolvedSlug ? selectOffer(offers, resolvedSlug, country, requestedId) : undefined;
          if (!offer) {
            element.remove();
            return;
          }
          const id = String(offer.offerId || offer.id);
          const gameSlug = offerGameSlug(offer) || resolvedSlug;
          const placement = element.getAttribute('data-placement') || destination.searchParams.get('placement') || 'article_content';
          const playParams = new URLSearchParams({ offer: id, placement });
          element.setAttribute('href', `/${gameSlug}/play?${playParams.toString()}`);
          element.setAttribute('data-offer-id', id);
          element.setAttribute('data-tracking-slug', gameSlug);
          element.setAttribute('rel', commercialRel(element.getAttribute('rel')));
          return;
        }
        const play = destination.origin === url.origin && destination.pathname.match(/^\/([a-z0-9-]+)\/play\/?$/);
        if (play) {
          const offer = selectOffer(offers, play[1], country, destination.searchParams.get('offer'));
          if (!offer) {
            element.remove();
            return;
          }
          const id = String(offer.offerId || offer.id);
          destination.searchParams.set('offer', id);
          element.setAttribute('href', destination.pathname + destination.search);
          element.setAttribute('data-offer-id', id);
        }
        if (
          isCommercialLink(element.getAttribute('href') || '', url.href) ||
          element.hasAttribute('data-offer-id') ||
          element.hasAttribute('data-tracking-slug')
        ) {
          element.setAttribute('rel', commercialRel(element.getAttribute('rel')));
        }
      },
    })
    .transform(response);

  if (edgeCache && edgeCacheKey && transformed.status === 200) {
    await storeHtmlInEdgeCache(edgeCache, edgeCacheKey, transformed, context.locals);
  }

  return transformed;
});
