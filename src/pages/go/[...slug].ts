import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { AFBOOSTER_SOURCE_ID, isOfferAvailable, loadAfboosterOffers, normalizeAfboosterTrackingUrl, offersForSlug } from '../../lib/offer-geo';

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
    url: 'https://afb.nexrivium.com/5J0D/2J2D3/',
    title: 'Raid: Shadow Legends (Plarium Play PC)'
  },
  'star-trek-fleet-command': {
    url: 'https://afb.nexrivium.com/5J0D/2J2C7/',
    title: 'Star Trek Fleet Command (PC / Mac)'
  }
};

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
          event_source_url: params.sourceUrl || 'https://nexrivium.com/',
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

    await fetch(`https://graph.facebook.com/v19.0/${params.pixelId}/events?access_token=${encodeURIComponent(params.accessToken)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.warn('[Meta CAPI] Dispatch failed:', err);
  }
}

export const GET: APIRoute = async ({ params, request, locals }) => {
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
  const country = request.headers.get('cf-ipcountry') || (request as any).cf?.country || 'XX';
  const catalogOffers = await loadAfboosterOffers(db);
  const matchingOffers = offersForSlug(catalogOffers, slug);
  const availableOffers = matchingOffers.filter((offer) => isOfferAvailable(offer, country));
  let destinationUrl = '';
  let linkTitle = slug;
  let explicitlyDisabled = false;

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

  // 3. Fallback to afbooster_gaming_offers in site_settings
  if (!destinationUrl && db) {
    try {
      const offersRow = await db
        .prepare('SELECT value FROM site_settings WHERE key = "afbooster_gaming_offers"')
        .first<{ value: string }>();
      if (offersRow?.value) {
        const parsed = JSON.parse(offersRow.value);
        const offers: any[] = parsed.offers || [];
        const match = availableOffers.find((offer: any) => offer.trackingLink) || offers.find((o: any) => {
          const oTitle = (o.gameTitle || o.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
          return (oTitle.includes(slug) || String(o.id) === slug || String(o.offerId) === slug) && isOfferAvailable(o, country);
        });
        if (match?.trackingLink && !['paused', 'disabled', 'inactive'].includes(String(match.status || '').toLowerCase()) && !match.trafficConflict) {
          destinationUrl = match.trackingLink;
          linkTitle = match.gameTitle || match.name || slug;
        }
      }
    } catch (err) {
      console.warn('[Go Engine] Fallback offers lookup failed:', err);
    }
  }

  // AFBooster links are fail-closed: a click may leave Nexrivium only when the
  // current visitor country is explicitly covered by a live catalog offer.
  if (destinationUrl && /^https?:\/\/afb\.nex(?:i|ri)vium\.com(?:\/|$)/i.test(destinationUrl)) {
    if (matchingOffers.length === 0 || availableOffers.length === 0) {
      return new Response('This game offer is not available in your country.', {
        status: 451,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'private, no-store', 'Vary': 'CF-IPCountry' }
      });
    }
    const liveDestination = availableOffers.find((offer: any) => offer.trackingLink)?.trackingLink;
    if (liveDestination) destinationUrl = liveDestination;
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
  const clickId = `nx_c_${timestamp}_${randomSuffix}`;

  // Capture context headers from Cloudflare
  const userAgent = (request.headers.get('user-agent') || '').slice(0, 300);
  const referer = request.headers.get('referer') || '';
  const clientIp = request.headers.get('cf-connecting-ip') || 'unknown';
  const ipHash = await hashIp(clientIp, String((env as any).IP_HASH_SECRET || ''));

  const reqUrl = new URL(request.url);
  const placement = reqUrl.searchParams.get('placement') || reqUrl.searchParams.get('source') || 'direct';
  const sourcePage = reqUrl.searchParams.get('ref_page') || referer;
  const now = new Date().toISOString();
  const clickAttribution = {
    gclid: reqUrl.searchParams.get('gclid') || '',
    gbraid: reqUrl.searchParams.get('gbraid') || '',
    wbraid: reqUrl.searchParams.get('wbraid') || '',
    utmSource: reqUrl.searchParams.get('utm_source') || '',
    utmMedium: reqUrl.searchParams.get('utm_medium') || '',
    utmCampaign: reqUrl.searchParams.get('utm_campaign') || '',
  };

  // Log click in D1 asynchronously (non-blocking for ultra-fast redirect)
  if (db) {
    const clickLogPromise = db
        .prepare(`
          INSERT INTO click_logs (click_id, link_slug, source_page, placement, country, user_agent, ip_hash, gclid, gbraid, wbraid, utm_source, utm_medium, utm_campaign, converted, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
        `)
        .bind(clickId, slug, sourcePage.slice(0, 500), placement.slice(0, 100), country, userAgent, ipHash, clickAttribution.gclid, clickAttribution.gbraid, clickAttribution.wbraid, clickAttribution.utmSource, clickAttribution.utmMedium, clickAttribution.utmCampaign, now)
        .run()
        .catch((logErr: unknown) => {
          console.error(JSON.stringify({ message: 'Failed to record click log', error: String(logErr) }));
        });
    locals.cfContext.waitUntil(clickLogPromise);
  }

  // Extract Meta cookies (_fbp, _fbc) for maximum match rate
  const cookieHeader = request.headers.get('cookie') || '';
  const fbpMatch = cookieHeader.match(/_fbp=([^;]+)/);
  const fbcMatch = cookieHeader.match(/_fbc=([^;]+)/);
  const fbp = fbpMatch ? fbpMatch[1] : undefined;
  const fbc = fbcMatch ? fbcMatch[1] : undefined;

  // Fire Meta Conversions API (CAPI) Server-Side Event asynchronously
  const metaPixelId = String((env as any).META_PIXEL_ID || '');
  const metaAccessToken = String((env as any).META_CAPI_ACCESS_TOKEN || '');
  const hasAdvertisingConsent = /(?:^|;\s*)rp-consent=granted(?:;|$)/.test(cookieHeader);

  if (hasAdvertisingConsent && metaPixelId && metaAccessToken) {
    locals.cfContext.waitUntil(sendMetaCapiLead({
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
  finalTargetUrl.searchParams.set('source', AFBOOSTER_SOURCE_ID);

  // Preserve campaign parameters. sub1 and source are reserved by Nexrivium.
  for (const [k, v] of reqUrl.searchParams.entries()) {
    if (k.startsWith('utm_') || k === 'sub2' || k === 'sub3' || k === 'sub4' || k === 'mgdid' || k === 'click_id' || k === 'fbclid' || k === 'gclid' || k === 'gbraid' || k === 'wbraid') {
      finalTargetUrl.searchParams.set(k, v);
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
