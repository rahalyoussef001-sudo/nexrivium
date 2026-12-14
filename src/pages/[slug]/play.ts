import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { AFBOOSTER_SOURCE_ID, affiliateCampaignSource, canonicalOfferSlug, isOfferAvailable, loadAfboosterOffers, normalizeAfboosterTrackingUrl, offersForSlug, selectOffer, offerPlatform } from '../../lib/offer-geo';
import { isKnownAutomatedVisitor } from '../../lib/automated-visitor';
import { attributionConsent, advertisingConsent } from '../../lib/consent-policy';

export const prerender = false;

// Fallback affiliate URLs for instant zero-latency routing if DB query fails
const STATIC_FALLBACK_LINKS: Record<string, { url: string; title: string }> = {
  'nte': {
    url: 'https://afb.nexrivium.com/5J0D/2J2B7/',
    title: 'Neverness to Everness (Official Client)'
  },
  'war-thunder': {
    url: 'https://afb.nexrivium.com/5J0D/2J2E9/',
    title: 'War Thunder (Gaijin Official Client)'
  },
  'raid-shadow-legends': {
    url: 'https://afb.nexrivium.com/5J0D/2J3C0/',
    title: 'Raid: Shadow Legends (Plarium Play PC)'
  },
  'star-trek-fleet-command': {
    url: 'https://afb.nexrivium.com/5J0D/2J2C7/',
    title: 'Star Trek Fleet Command (PC / Mac)'
  }
};

function extractGa4Ids(cookieHeader: string): { gaClientId: string; gaSessionId: string } {
  if (!cookieHeader) return { gaClientId: '', gaSessionId: '' };
  const clientMatch = cookieHeader.match(/(?:^|;\s*)_ga=GA\d+\.\d+\.([A-Za-z0-9_-]{1,64}\.\d{1,20})(?:;|$)/);
  const gs2Match = cookieHeader.match(/(?:^|;\s*)_ga_[A-Z0-9]+=GS2\.\d+\.(?:[^;]*\$)?s(\d{8,15})(?:[$;]|$)/);
  const gs1Match = !gs2Match ? cookieHeader.match(/(?:^|;\s*)_ga_[A-Z0-9]+=GS1\.\d+\.(\d{8,15})\./) : null;
  return {
    gaClientId: clientMatch ? clientMatch[1] : '',
    gaSessionId: gs2Match ? gs2Match[1] : (gs1Match ? gs1Match[1] : ''),
  };
}

async function hashIp(ip: string, secret: string): Promise<string> {
  if (!secret || ip === 'unknown') return 'anon';
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const hashBuffer = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(ip));
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
  } catch {
    return 'anon';
  }
}

function resolveEventSourceUrl(rawUrl: string): string {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return 'https://nexrivium.com/';
  try {
    const normalized = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    const resolved = new URL(normalized, 'https://nexrivium.com');
    if (!['https:', 'http:'].includes(resolved.protocol) || resolved.username || resolved.password) {
      return 'https://nexrivium.com/';
    }
    return resolved.href;
  } catch {
    return 'https://nexrivium.com/';
  }
}

async function sendMetaCapiLead(params: {
  pixelId: string;
  accessToken: string;
  clickId: string;
  linkTitle: string;
  slug: string;
  placement: string;
  clientIp: string;
  userAgent: string;
  sourceUrl: string;
  fbp?: string;
  fbc?: string;
}) {
  try {
    const payload = {
      data: [
        {
          event_name: 'go2offer',
          event_time: Math.floor(Date.now() / 1000),
          event_id: params.clickId,
          event_source_url: resolveEventSourceUrl(params.sourceUrl),
          action_source: 'website',
          user_data: {
            client_ip_address: params.clientIp !== 'unknown' ? params.clientIp : undefined,
            client_user_agent: params.userAgent || undefined,
            fbp: params.fbp || undefined,
            fbc: params.fbc || undefined
          },
          custom_data: {
            content_name: params.linkTitle,
            content_category: 'Gaming Offer',
            offer_slug: params.slug,
            placement: params.placement
          }
        }
      ]
    };

    const res = await fetch(`https://graph.facebook.com/v26.0/${params.pixelId}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${params.accessToken}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({})) as Record<string, any>;
      console.warn(JSON.stringify({
        type: 'meta_capi_rejected',
        status: res.status,
        code: errBody?.error?.code,
        event_id: params.clickId,
      }));
    }
  } catch (err) {
    console.warn('[Meta CAPI] Dispatch failed:', err);
  }
}

export const GET: APIRoute = async ({ params, request, locals }) => {
  // Crawlers and speculative navigation must never create partner clicks.
  const purpose = [request.headers.get('purpose'), request.headers.get('sec-purpose'), request.headers.get('x-purpose')].filter(Boolean).join(' ');
  if (request.method === 'HEAD' || /prefetch|prerender/i.test(purpose) || isKnownAutomatedVisitor(request)) {
    return new Response(null, { status: 204, headers: {
      'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow',
      'Vary': 'User-Agent, Purpose, Sec-Purpose, X-Purpose',
    } });
  }
  // Block non-JS HTTP scrapers following SSR /play links on the Cloudflare edge.
  // Legitimate clicks from BaseLayout carry a fresh nx_click_id, and direct ad clicks carry gclid/gbraid/wbraid.
  const initialUrl = new URL(request.url);
  const initialClickId = initialUrl.searchParams.get('nx_click_id') || '';
  const hasValidInitialClickId = /^nx_c_[a-z0-9]{8,12}_[a-f0-9]{10,32}$/.test(initialClickId);
  if (request.headers.has('cf-ray') && !hasValidInitialClickId) {
    const secFetchMode = (request.headers.get('sec-fetch-mode') || '').toLowerCase();
    const secFetchSite = (request.headers.get('sec-fetch-site') || '').toLowerCase();
    const rawReferer = request.headers.get('referer') || '';
    let hasSameOriginReferer = false;
    if (rawReferer) {
      try {
        const refHost = new URL(rawReferer).hostname.toLowerCase();
        hasSameOriginReferer = refHost === 'nexrivium.com' || refHost === 'www.nexrivium.com';
      } catch {}
    }
    const hasPaidClickParam = Boolean(
      initialUrl.searchParams.get('gclid') ||
      initialUrl.searchParams.get('gbraid') ||
      initialUrl.searchParams.get('wbraid') ||
      initialUrl.searchParams.get('fbclid') ||
      initialUrl.searchParams.get('mgdid')
    );
    if (secFetchMode === 'navigate' && hasPaidClickParam) {
      // Allow direct paid search click navigation through to 302 redirect.
    } else if (secFetchMode === 'navigate' && (secFetchSite === 'same-origin' || hasSameOriginReferer)) {
      // Rare browser navigation without JS nx_click_id (e.g. context-menu "Open in new tab")
      // or referer-spoofing scraper: serve a lightweight noindex 1-click interstitial with a
      // fresh nx_click_id instead of writing to D1 or redirecting scrapers to AFBooster.
      const stepUrl = new URL(request.url);
      const stepClickId = `nx_c_${Date.now().toString(36)}_${crypto.randomUUID().replace(/-/g, '').slice(0, 10)}`;
      stepUrl.searchParams.set('nx_click_id', stepClickId);
      const safeHref = (stepUrl.pathname + stepUrl.search)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Continue — Nexrivium</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#09090b;color:#f6f5f2;font:600 16px/1.5 system-ui,sans-serif}.card{padding:28px 32px;border-radius:14px;background:#121216;border:1px solid rgba(255,255,255,.1);text-align:center;max-width:360px}p{margin:0 0 18px;color:#9e9b95;font-weight:400;font-size:14px}a{display:inline-block;padding:12px 24px;border-radius:8px;background:#f69a4a;color:#09090b;text-decoration:none;font-weight:700;letter-spacing:.04em}</style></head><body><div class="card"><p>Continue to the game partner page.</p><a href="${safeHref}" rel="noopener noreferrer nofollow sponsored">PLAY FREE &#8599;</a></div></body></html>`;
      return new Response(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'private, no-store',
          'X-Robots-Tag': 'noindex, nofollow',
          'Vary': 'User-Agent, Purpose, Sec-Purpose, X-Purpose, Sec-Fetch-Mode, Sec-Fetch-Site',
        },
      });
    } else {
      return new Response(null, {
        status: 204,
        headers: {
          'Cache-Control': 'private, no-store',
          'X-Robots-Tag': 'noindex, nofollow',
          'Vary': 'User-Agent, Purpose, Sec-Purpose, X-Purpose, Sec-Fetch-Mode, Sec-Fetch-Site',
        },
      });
    }
  }
  const rawSlug = String(params.slug || '').toLowerCase().trim();
  // Strip any trailing slashes or subpaths
  const slug = rawSlug.split('/')[0];

  if (!slug) {
    return new Response(null, {
      status: 302,
      headers: { 'Location': 'https://nexrivium.com/' }
    });
  }

  const db = (env as any).DB as D1Database | undefined;
  const country = (request.headers.get('cf-ipcountry') || (request as any).cf?.country || 'XX').toUpperCase();
  const catalogOffers = await loadAfboosterOffers(db);
  const matchingOffers = offersForSlug(catalogOffers, slug);
  const rawRequestedOfferId = new URL(request.url).searchParams.get('offer');
  // Existing bookmarks and article links continue to use the replacement offer.
  const requestedOfferId = canonicalOfferSlug(slug) === 'arknights-endfield' && rawRequestedOfferId === '20116'
    ? '20331' : rawRequestedOfferId;
  const selectedOffer = selectOffer(catalogOffers, slug, country, requestedOfferId);
  const availableOffers = selectedOffer ? [selectedOffer] : [];
  if (requestedOfferId && availableOffers.length === 0) {
    return new Response('This game offer is not available in your country.', {
      status: 451,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'private, no-store', 'Vary': 'CF-IPCountry' }
    });
  }
  let destinationUrl = '';
  let linkTitle = slug;
  let explicitlyDisabled = false;
  const ua = request.headers.get('user-agent') || '';
  const mobile = /android|iphone|ipad|ipod/i.test(ua) || request.headers.get('sec-ch-ua-mobile') === '?1';
  const isWindowsUa = !mobile && /windows|win32|win64/i.test(ua);
  const isMacUa = !mobile && /macintosh|mac os x/i.test(ua);
  const selectedPlatform = selectedOffer && offerPlatform(String(selectedOffer.offerId || selectedOffer.id));
  const osEligible = selectedPlatform === 'windows_mac'
    ? (isWindowsUa || isMacUa)
    : (selectedPlatform === 'windows' && isWindowsUa);
  if (selectedOffer && !osEligible) {
    return new Response('This offer requires a compatible desktop computer. You can continue reading the guide on this device.', {
      status: 422, headers: {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'private, no-store'}
    });
  }

  // 1. Check D1 tracking_links table
  if (db) {
    try {
      const link = await db
        .prepare('SELECT destination_url, title, active FROM tracking_links WHERE slug = ?')
        .bind(slug)
        .first<{ destination_url: string; title: string; active: number }>();

      if (link && !link.active) {
        explicitlyDisabled = true;
      } else if (link?.destination_url) {
        destinationUrl = link.destination_url;
        linkTitle = link.title || slug;
      }
    } catch (err) {
      console.warn('[Go Engine] D1 lookup failed:', err);
    }
  }

  if (explicitlyDisabled) {
    return new Response('This offer is currently unavailable.', {
      status: 410,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }

  // 2. Fallback to static registry if not in D1
  if (!destinationUrl && STATIC_FALLBACK_LINKS[slug]) {
    destinationUrl = STATIC_FALLBACK_LINKS[slug].url;
    linkTitle = STATIC_FALLBACK_LINKS[slug].title;
  }

  // 3. Fallback to already-loaded afbooster_gaming_offers catalog
  if (!destinationUrl && catalogOffers.length > 0) {
    const match = availableOffers.find((offer: any) => offer.trackingLink) || catalogOffers.find((o: any) => {
      const oTitle = (o.gameTitle || o.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      return (oTitle.includes(slug) || String(o.id) === slug || String(o.offerId) === slug) && isOfferAvailable(o, country);
    });
    if (match?.trackingLink && !['paused', 'disabled', 'inactive'].includes(String(match.status || '').toLowerCase()) && !match.trafficConflict) {
      destinationUrl = match.trackingLink;
      linkTitle = match.gameTitle || match.name || slug;
    }
  }

  // AFBooster links are fail-closed: a click may leave Nexrivium only when the
  // current visitor country is explicitly covered by a live catalog offer.
  if (destinationUrl && /^https?:\/\/afb\.nexi?rivium\.com(?:\/|$)/i.test(destinationUrl)) {
    if (matchingOffers.length === 0 || availableOffers.length === 0) {
      return new Response('This game offer is not available in your country.', {
        status: 451,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'private, no-store', 'Vary': 'CF-IPCountry' }
      });
    }
    const currentMatchesAvailable = availableOffers.find((offer: any) =>
      offer.trackingLink && destinationUrl.includes(new URL(offer.trackingLink).pathname)
    );
    if (!currentMatchesAvailable) {
      const liveDestination = availableOffers.find((offer: any) => offer.trackingLink)?.trackingLink;
      if (liveDestination) destinationUrl = liveDestination;
    }
  }

  // 4. Default fallback if unknown slug
  if (!destinationUrl) {
    return new Response(null, {
      status: 302,
      headers: {
        'Location': 'https://nexrivium.com/',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    });
  }

  // Generate unique click ID: nx_c_{timestamp_base36}_{uuid}
  const timestamp = Date.now().toString(36);
  const randomSuffix = crypto.randomUUID().replace(/-/g, '').slice(0, 10);
  const requestedClickId = new URL(request.url).searchParams.get('nx_click_id') || '';
  let clickId = /^nx_c_[a-z0-9]{8,12}_[a-f0-9]{10,32}$/.test(requestedClickId)
    ? requestedClickId : `nx_c_${timestamp}_${randomSuffix}`;

  // Capture context headers from Cloudflare
  const userAgent = (request.headers.get('user-agent') || '').slice(0, 300);
  const referer = request.headers.get('referer') || '';
  const clientIp = request.headers.get('cf-connecting-ip') || 'unknown';
  const ipHash = await hashIp(clientIp, String((env as any).IP_HASH_SECRET || ''));

  const reqUrl = new URL(request.url);
  const rawPlacement = reqUrl.searchParams.get('placement') || reqUrl.searchParams.get('source') || 'direct';
  const placement = rawPlacement.replace(/[^a-zA-Z0-9_.:/-]/g, '').slice(0, 100) || 'direct';
  let sourcePage = reqUrl.searchParams.get('ref_page') || referer;
  const now = new Date().toISOString();
  const cookieHeader = request.headers.get('cookie') || '';

  // Regional consent model:
  // Preserve campaign attribution outside the consent region regardless of
  // optional tracker choices. In the consent region, require explicit opt-in.
  // Modèle de consentement :
  // Le clic sortant vers l'offre partenaire est une action volontaire du visiteur.
  // Les paramètres d'attribution de campagne (gclid, etc.) sont conservés par défaut
  // et ne sont purgés que si l'utilisateur a expressément choisi 'denied'.
  const hasAttributionConsent = attributionConsent(country, cookieHeader);
  const hasOptionalAdvertisingConsent = advertisingConsent(cookieHeader);
  const hasValidRequestedClickId = /^nx_c_[a-z0-9]{8,12}_[a-f0-9]{10,32}$/.test(requestedClickId);

  if (!hasAttributionConsent) {
    // Referrers can carry advertising identifiers even when the offer URL does not.
    sourcePage = sourcePage.split(/[?#]/)[0];
  }
  const trafficSource = hasAttributionConsent ? affiliateCampaignSource(reqUrl.searchParams) : 'unattributed';
  const isGoogleAdsClick = trafficSource === 'google_ads';
  const clickAttribution = {
    gclid: hasAttributionConsent && isGoogleAdsClick ? reqUrl.searchParams.get('gclid') || '' : '',
    gbraid: hasAttributionConsent && isGoogleAdsClick ? reqUrl.searchParams.get('gbraid') || '' : '',
    wbraid: hasAttributionConsent && isGoogleAdsClick ? reqUrl.searchParams.get('wbraid') || '' : '',
    utmSource: hasAttributionConsent ? (trafficSource === 'nxrv' ? 'blog' : trafficSource) : '',
    utmMedium: hasAttributionConsent ? reqUrl.searchParams.get('utm_medium') || '' : '',
    utmCampaign: hasAttributionConsent ? reqUrl.searchParams.get('utm_campaign') || '' : '',
  };
  const gaIds = hasAttributionConsent
    ? extractGa4Ids(cookieHeader)
    : { gaClientId: '', gaSessionId: '' };

  // Détection de bot vs humain
  const isBotVisitor =
    isKnownAutomatedVisitor(request) ||
    (!hasValidRequestedClickId && !referer && !clickAttribution.gclid && !clickAttribution.gbraid && !clickAttribution.wbraid);
  const isBot = isBotVisitor ? 1 : 0;

  // Anti-Double Click Guard:
  // Suppress duplicate database writes and duplicate conversion events if
  // the same IP clicked this exact game within 3.5 seconds.
  let isDuplicateClick = false;
  if (db && ipHash && ipHash !== 'anon') {
    try {
      const recentClick = await db.prepare(`
        SELECT id, click_id, created_at FROM click_logs 
        WHERE ip_hash = ? AND link_slug = ? 
        ORDER BY id DESC LIMIT 1
      `).bind(ipHash, slug).first<{ id: number; click_id: string; created_at: string }>();

      if (recentClick?.created_at) {
        const diffMs = Date.now() - new Date(recentClick.created_at).getTime();
        if (diffMs >= 0 && diffMs < 3500) {
          isDuplicateClick = true;
          if (recentClick.click_id) {
            clickId = recentClick.click_id;
          }
          console.warn(`[Anti-DoubleClick] Suppressed duplicate click for ${slug} (${diffMs}ms after click #${recentClick.id})`);
        }
      }
    } catch {
      // Fail open if deduplication check query fails
    }
  }

  // Persist before leaving: retry the same ID so a committed-but-interrupted
  // write cannot create a duplicate on the second attempt.
  let recorded = false;
  if (db && !isDuplicateClick) {
    for (let attempt = 0; attempt < 2 && !recorded; attempt++) {
      try {
        let result: D1Result<unknown>;
        try {
          result = await db.prepare(`
            INSERT OR IGNORE INTO click_logs (click_id, link_slug, source_page, placement, country, user_agent, ip_hash, gclid, gbraid, wbraid, utm_source, utm_medium, utm_campaign, converted, is_bot, ga_client_id, ga_session_id, consent_granted, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)
          `).bind(clickId, slug, sourcePage.slice(0, 500), placement.slice(0, 100), country, userAgent, ipHash, clickAttribution.gclid, clickAttribution.gbraid, clickAttribution.wbraid, clickAttribution.utmSource, clickAttribution.utmMedium, clickAttribution.utmCampaign, isBot, gaIds.gaClientId || null, gaIds.gaSessionId || null, hasAttributionConsent ? 1 : 0, now).run();
        } catch (colErr: any) {
          if (!/ga_client_id|ga_session_id|consent_granted|no such column|has no column/i.test(String(colErr?.message || colErr))) throw colErr;
          result = await db.prepare(`
            INSERT OR IGNORE INTO click_logs (click_id, link_slug, source_page, placement, country, user_agent, ip_hash, gclid, gbraid, wbraid, utm_source, utm_medium, utm_campaign, converted, is_bot, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
          `).bind(clickId, slug, sourcePage.slice(0, 500), placement.slice(0, 100), country, userAgent, ipHash, clickAttribution.gclid, clickAttribution.gbraid, clickAttribution.wbraid, clickAttribution.utmSource, clickAttribution.utmMedium, clickAttribution.utmCampaign, isBot, now).run();
        }
        recorded = result.success === true && result.meta.changes === 1;
        if (result.success && !recorded) {
          // A retry of this request is safe; a reused client ID is not.
          const existing = await db.prepare('SELECT created_at FROM click_logs WHERE click_id = ?').bind(clickId).first<{ created_at: string }>();
          recorded = existing?.created_at === now;
          if (!recorded) return new Response('This click has already been processed. Please return to the article and try again.', {
            status: 409, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
          });
        }
      } catch {
        console.error(JSON.stringify({ message: 'Click persistence failed', attempt: attempt + 1, clickId }));
      }
    }
  }
  if (!recorded && !isDuplicateClick) {
    return new Response('The offer could not be opened. Please try again shortly.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'Retry-After': '5' }
    });
  }

  // Extract Meta cookies (_fbp, _fbc) for maximum match rate
  const fbpMatch = cookieHeader.match(/_fbp=([^;]+)/);
  const fbcMatch = cookieHeader.match(/_fbc=([^;]+)/);
  const fbp = fbpMatch ? fbpMatch[1] : undefined;
  const fbc = fbcMatch ? fbcMatch[1] : undefined;

  // Fire Meta Conversions API (CAPI) Server-Side Event asynchronously
  const metaPixelId = String((env as any).META_PIXEL_ID || '1439478961333044');
  const metaAccessToken = String((env as any).META_CAPI_ACCESS_TOKEN || '');

  if (!isDuplicateClick && hasOptionalAdvertisingConsent && metaPixelId && metaAccessToken) {
    const ctx = (locals as any)?.cfContext;
    if (ctx?.waitUntil) {
      ctx.waitUntil(sendMetaCapiLead({
        pixelId: metaPixelId,
        accessToken: metaAccessToken,
        clickId,
        linkTitle,
        slug,
        placement,
        clientIp,
        userAgent,
        sourceUrl: sourcePage || referer,
        fbp,
        fbc
      }));
    }
  }

  // Canonicalize every AFBooster redirect. AFBooster returns the unique click ID in sub1.
  let finalTargetUrl: URL;
  try {
    finalTargetUrl = new URL(normalizeAfboosterTrackingUrl(destinationUrl));
  } catch {
    // If destinationUrl is relative or malformed
    finalTargetUrl = new URL(destinationUrl, 'https://afb.nexrivium.com');
  }
  if (!['https:', 'http:'].includes(finalTargetUrl.protocol)) {
    return new Response(null, {
      status: 302,
      headers: { 'Location': 'https://nexrivium.com/', 'Cache-Control': 'no-store' }
    });
  }

  finalTargetUrl.searchParams.set('sub1', clickId);
  // Every blog redirect stays attributed to the blog's AFBooster source; channel separation lives in sub4/utm_source/GA4.
  finalTargetUrl.searchParams.set('source', AFBOOSTER_SOURCE_ID);
  // Keep the site's correlation ID in sub1; the ad network ID has its own field.
  if (hasAttributionConsent && trafficSource === 'mgid' && reqUrl.searchParams.get('mgdid')) {
    finalTargetUrl.searchParams.set('visitor_id', reqUrl.searchParams.get('mgdid')!);
  }
  if (!hasAttributionConsent) {
    for (const key of [...finalTargetUrl.searchParams.keys()]) {
      if (key.startsWith('utm_') || ['fbclid', 'gclid', 'gbraid', 'wbraid', 'mgdid', 'click_id', 'sub2', 'sub3', 'sub4'].includes(key)) finalTargetUrl.searchParams.delete(key);
    }
  }

  // Preserve campaign parameters. sub1 and source are reserved by Nexrivium.
  for (const [k, v] of reqUrl.searchParams.entries()) {
    if (!isGoogleAdsClick && ['gclid','gbraid','wbraid'].includes(k)) continue;
    if (trafficSource !== 'mgid' && k === 'mgdid') continue;
    if (!hasAttributionConsent && (k.startsWith('utm_') || ['fbclid', 'gclid', 'gbraid', 'wbraid', 'mgdid', 'click_id', 'sub2', 'sub3', 'sub4'].includes(k))) continue;
    if (k.startsWith('utm_') || k === 'sub2' || k === 'sub3' || k === 'sub4' || k === 'mgdid' || k === 'click_id' || k === 'fbclid' || k === 'gclid' || k === 'gbraid' || k === 'wbraid') {
      finalTargetUrl.searchParams.set(k, v);
    }
  }
  if (hasAttributionConsent) {
    if (clickAttribution.utmCampaign && !finalTargetUrl.searchParams.get('sub2')) {
      finalTargetUrl.searchParams.set('sub2', clickAttribution.utmCampaign.slice(0, 100));
    }
    if (placement && placement !== 'direct' && !finalTargetUrl.searchParams.get('sub3')) {
      finalTargetUrl.searchParams.set('sub3', placement.slice(0, 100));
    }
    if (clickAttribution.utmSource && !finalTargetUrl.searchParams.get('sub4')) {
      finalTargetUrl.searchParams.set('sub4', clickAttribution.utmSource.slice(0, 100));
    }
  }

  // 302 Found redirect with anti-caching headers so every click triggers a unique click_id
  return new Response(null, {
    status: 302,
    headers: {
      'Location': finalTargetUrl.toString(),
      'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
      'Pragma': 'no-cache',
      'Expires': '0',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Nexrivium-Click-Id': clickId
    }
  });
};
