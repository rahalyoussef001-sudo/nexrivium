type Offer = Record<string, any>;

/** Retain recorded owner approvals when a catalog refresh repeats conflicting traffic lists. */
export function preserveOwnerTrafficApprovals(incoming: Offer[], previous: Offer[]) {
  const approvals = new Map(previous
    .filter(offer => /^owner_confirmed_\d{4}-\d{2}-\d{2}$/.test(String(offer.seoApproval || '')))
    .map(offer => [String(offer.offerId || offer.id), offer.seoApproval]));
  return incoming.map(offer => {
    const approval = approvals.get(String(offer.offerId || offer.id));
    return approval ? { ...offer, trafficConflict: false, seoApproval: approval } : offer;
  });
}

/** Extract a clean display title from an AFBooster offer name. */
export function cleanGameTitle(rawName?: string | null): string {
  if (!rawName) return 'Gaming Offer';
  return String(rawName)
    .replace(/>>.*$/i, '')
    .replace(/- WIN ONLY.*$/i, '')
    .replace(/- WIN\/MAC.*$/i, '')
    .replace(/- CPP.*$/i, '')
    .replace(/- CPI.*$/i, '')
    .replace(/— Windows uniquement.*$/i, '')
    .trim();
}

/** Reconcile live AFBooster MCP offers against the cached catalog while preserving owner approvals and paused offers. */
export function reconcileAfboosterCatalog(rawLiveOffers: Offer[], previousOffers: Offer[] = [], syncedAt = new Date().toISOString()) {
  const liveOfferIds = new Set(rawLiveOffers.map((o) => String(o.id)));
  const previousMap = new Map(previousOffers.map((o) => [String(o.offerId || o.id), o]));

  let addedCount = 0;
  let updatedCount = 0;
  let pausedCount = 0;

  const liveFormatted = rawLiveOffers.map((live) => {
    const idStr = String(live.id);
    const prev = previousMap.get(idStr);
    const trackingLink = normalizeAfboosterTrackingUrl(live.tracking_link);
    const geos = Array.from(new Set([
      ...(Array.isArray(live.geo) ? live.geo : []),
      ...((Array.isArray(live.payouts) ? live.payouts : []).flatMap((tier: any) => Array.isArray(tier?.countries) ? tier.countries : [])),
    ]))
      .map((geo) => normalizeCountry(geo))
      .filter(Boolean);

    const isNew = !prev;
    let isUpdated = false;
    if (prev) {
      const prevGeos = Array.isArray(prev.geos) ? [...prev.geos].map((g) => normalizeCountry(g)).filter(Boolean).sort() : [];
      const nextGeos = [...geos].sort();
      if (
        prev.payout !== live.payout ||
        prev.trackingLink !== trackingLink ||
        JSON.stringify(prevGeos) !== JSON.stringify(nextGeos) ||
        prev.status === 'paused'
      ) {
        isUpdated = true;
      }
    }

    if (isNew) addedCount++;
    else if (isUpdated) updatedCount++;

    const allowedTraffic = Array.isArray(live.allowed_traffic) ? live.allowed_traffic : [];
    const restrictedTraffic = Array.isArray(live.restricted_traffic) ? live.restricted_traffic : [];
    const restrictedLower = restrictedTraffic.map((v: any) => String(v).toLowerCase());

    return {
      id: live.id,
      offerId: idStr,
      name: live.name,
      gameTitle: cleanGameTitle(live.name),
      category: String(live.category || 'Gaming').toLowerCase(),
      conversionFlow: live.conversion_flow || 'CPA',
      currency: live.currency || 'USD',
      payout: live.payout || 0,
      payoutFormatted: `${live.currency === 'EUR' ? '€' : '$'}${Number(live.payout || 0).toFixed(2)} ${live.currency || 'USD'}`,
      geos,
      payouts: live.payouts || [],
      trackingLink,
      previewUrl: live.preview_url || '',
      description: live.description || '',
      status: String(live.status || 'unknown').toLowerCase(),
      isNew,
      isUpdated,
      allowedTraffic,
      restrictedTraffic,
      dailyCap: live.daily_cap || 0,
      assignedAt: live.assigned_at || '',
      syncedAt,
      trafficConflict: allowedTraffic.some((item: any) => restrictedLower.includes(String(item).toLowerCase())),
    };
  });

  const reconciledOffers: Offer[] = preserveOwnerTrafficApprovals(liveFormatted, previousOffers);

  for (const prev of previousOffers) {
    const prevId = String(prev.offerId || prev.id);
    if (!liveOfferIds.has(prevId)) {
      pausedCount++;
      reconciledOffers.push({
        ...prev,
        status: 'paused',
        statusNote: 'Offre mise en pause ou retirée sur le réseau AFBooster',
        syncedAt,
      });
    }
  }

  return {
    lastSynced: syncedAt,
    summary: {
      total: reconciledOffers.length,
      active: rawLiveOffers.length,
      added: addedCount,
      updated: updatedCount,
      paused: pausedCount,
      lastSynced: syncedAt,
    },
    offers: reconciledOffers,
  };
}

export const AFBOOSTER_TRACKING_HOST = 'afb.nexrivium.com';
export const AFBOOSTER_SOURCE_ID = 'nxrv';

/** Paid acquisition is separate from the site's organic/editorial affiliate source. */
export function affiliateCampaignSource(params: URLSearchParams): 'mgid' | 'google_ads' | 'nxrv' {
  const source=(params.get('utm_source') || '').toLowerCase();
  const medium=(params.get('utm_medium') || '').toLowerCase();
  if(source==='mgid') return 'mgid';
  if(source==='google_ads' || source==='googleads' || (source==='google' && /^(cpc|ppc|paid|paidsearch|paid_search)$/.test(medium))) return 'google_ads';
  if(source && source!=='google') return 'nxrv';
  if(params.get('mgdid')) return 'mgid';
  if(params.get('gclid') || params.get('gbraid') || params.get('wbraid')) return 'google_ads';
  return 'nxrv';
}

/** Canonicalize an AFBooster-provided link before it is cached or used. */
export function normalizeAfboosterTrackingUrl(raw?: string | null) {
  const value = String(raw || '').trim();
  if (!value) return '';
  try {
    const url = new URL(value);
    url.protocol = 'https:';
    url.hostname = AFBOOSTER_TRACKING_HOST;
    url.port = '';
    url.username = '';
    url.password = '';
    url.hash = '';
    url.searchParams.delete('sub1');
    url.searchParams.delete('sub2');
    url.searchParams.set('source', AFBOOSTER_SOURCE_ID);
    return url.toString();
  } catch {
    return '';
  }
}

const OFFER_GAME_SLUGS: Record<string, string> = {
  '20244': 'arena-breakout-infinite',
  '20116': 'arknights-endfield',
  '20331': 'arknights-endfield',
  '20333': 'arknights-endfield',
  '20258': 'enlisted',
  '20257': 'foundation-galactic-frontier',
  '20265': 'genshin-impact',
  '20111': 'infinity-kingdom',
  '20126': 'mu-dark-epoch',
  '20349': 'aniimo',
  '20305': 'once-human',
  '20246': 'neverness-to-everness',
  '20309': 'neverness-to-everness',
  '20301': 'neverness-to-everness',
  '20236': 'nikke-goddess-of-victory',
  '20110': 'project-entropy',
  '20256': 'ragnarok-online',
  '20243': 'raid-shadow-legends',
  '20330': 'raid-shadow-legends',
  '20235': 'rise-of-kingdoms',
  '20270': 'soul-land-awakening-world',
  '20237': 'star-trek-fleet-command',
  '20261': 'three-kingdoms-strategy-for-the-world',
  '20114': 'tiles-survive',
  '20259': 'war-thunder',
  '20109': 'where-winds-meet',
  '20242': 'world-of-sea-battle',
  '20260': 'world-of-tanks-heat',
  '20298': 'wuthering-waves',
  '20264': 'zenless-zone-zero',
};

const SLUG_ALIASES: Record<string, string> = {
  nte: 'neverness-to-everness',
  raid: 'raid-shadow-legends',
  'star-trek': 'star-trek-fleet-command',
  'arknights-endfield-steam': 'arknights-endfield',
};

/** Offer contract, not the game's general platform support. Unknown offers do not convert. */
export const OFFER_PLATFORMS: Record<string, 'windows' | 'windows_mac'> = Object.fromEntries(
  Object.keys(OFFER_GAME_SLUGS).map(id => [id, ['20237', '20259'].includes(id) ? 'windows_mac' : 'windows'])
) as Record<string, 'windows' | 'windows_mac'>;

export function offerPlatform(offerId: string): 'windows' | 'windows_mac' | undefined {
  return OFFER_PLATFORMS[offerId];
}

export function normalizeCountry(country?: string | null) {
  const value = String(country || '').trim().toUpperCase();
  if (value === 'UK') return 'GB';
  return value;
}

export function canonicalOfferSlug(slug?: string | null) {
  const value = String(slug || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return SLUG_ALIASES[value] || value;
}

export function offerGameSlug(offer: Offer) {
  // IDs may be reassigned by the network. The current catalog identifies 20305 as Once Human.
  if (/^once\s+human\b/i.test(String(offer.name || ''))) return 'once-human';
  if (String(offer.offerId || offer.id) === '20305' && offer.name && !/^once\s+human\b/i.test(offer.name)) return '';
  return OFFER_GAME_SLUGS[String(offer.offerId || offer.id)] || '';
}

export function offerCountries(offer: Offer) {
  const countries = new Set<string>();
  for (const geo of Array.isArray(offer.geos) ? offer.geos : []) countries.add(normalizeCountry(geo));
  for (const tier of Array.isArray(offer.payouts) ? offer.payouts : []) {
    for (const geo of Array.isArray(tier?.countries) ? tier.countries : []) countries.add(normalizeCountry(geo));
  }
  countries.delete('');
  return countries;
}

export function isOfferUsable(offer: Offer) {
  const status = String(offer.status || '').toLowerCase();
  return !['paused', 'disabled', 'inactive', 'rejected', 'expired'].includes(status) && !offer.trafficConflict;
}

export function isOfferAvailable(offer: Offer, country?: string | null) {
  if (!isOfferUsable(offer)) return false;
  const geo = normalizeCountry(country);
  if (!/^[A-Z]{2}$/.test(geo) || geo === 'XX') return false;
  const countries = offerCountries(offer);
  return countries.has('ALL') || countries.has('WW') || countries.has(geo);
}

const LOCALS_OFFERS_KEY = Symbol.for('nexrivium.afboosterOffersPromise');

/** Load AFBooster offers once per request when `locals` is provided. */
export async function loadAfboosterOffers(db?: D1Database, locals?: Record<string, any>) {
  if (locals && typeof locals === 'object' && locals[LOCALS_OFFERS_KEY as any]) {
    return locals[LOCALS_OFFERS_KEY as any] as Promise<Offer[]>;
  }
  if (!db) return [] as Offer[];
  const promise = (async () => {
    try {
      const row = await db.prepare("SELECT value FROM site_settings WHERE key = 'afbooster_gaming_offers'").first<{ value: string }>();
      const parsed = row?.value ? JSON.parse(row.value) : null;
      return Array.isArray(parsed?.offers) ? parsed.offers : [];
    } catch {
      return [] as Offer[];
    }
  })();
  if (locals && typeof locals === 'object') {
    locals[LOCALS_OFFERS_KEY as any] = promise;
  }
  return promise;
}

export function offersForSlug(offers: Offer[], slug: string) {
  const canonical = canonicalOfferSlug(slug);
  return offers.filter((offer) => offerGameSlug(offer) === canonical);
}

/** Same selection for HTML CTA identity and the redirect destination. */
export function selectOffer(offers: Offer[], slug: string, country: string, requested?: string | null) {
  const canonical = canonicalOfferSlug(slug);
  const id = canonical === 'arknights-endfield' && requested === '20116' ? '20331' : requested;
  const candidates = offersForSlug(offers, canonical).filter(offer => isOfferAvailable(offer, country)
    // Keep direct Windows as the default; explicit Steam articles retain their offer.
    && (canonical !== 'arknights-endfield' || String(offer.offerId || offer.id) === '20331' || (id === '20333' && String(offer.offerId || offer.id) === id)));
  if (id) return candidates.find(offer => String(offer.offerId || offer.id) === id);
  const preferred: Record<string,string> = {'arknights-endfield':'20331','neverness-to-everness':'20246','raid-shadow-legends':'20243'};
  return candidates.find(offer => String(offer.offerId || offer.id) === preferred[canonical]) || candidates[0];
}

export function isGameAvailable(offers: Offer[], slug: string, country?: string | null) {
  return offersForSlug(offers, slug).some((offer) => isOfferAvailable(offer, country));
}

export function availableGameSlugs(offers: Offer[], country?: string | null) {
  return new Set(offers.filter((offer) => isOfferAvailable(offer, country)).map(offerGameSlug).filter(Boolean));
}

/** Known visitor countries get an offer-gated catalog; unknown/XX keep unfiltered editorial. */
export function offerVisibilitySlugs(offers: Offer[], country?: string | null) {
  const geo = normalizeCountry(country);
  if (!/^[A-Z]{2}$/.test(geo) || geo === 'XX') return null;
  return availableGameSlugs(offers, geo);
}

/** Articles without a game stay visible; game articles require an available partner offer. */
export function articleAllowedForCountry(gameSlug: string | null | undefined, available: Set<string> | null) {
  if (!available) return true;
  if (!gameSlug) return true;
  return available.has(canonicalOfferSlug(gameSlug));
}

export function filterArticlesForCountry<T extends { gameSlug?: string | null }>(articles: T[], available: Set<string> | null) {
  if (!available) return articles;
  return articles.filter((article) => articleAllowedForCountry(article.gameSlug, available));
}
