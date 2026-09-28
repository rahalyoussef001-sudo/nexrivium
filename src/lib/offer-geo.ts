type Offer = Record<string, any>;

export const AFBOOSTER_TRACKING_HOST = 'afb.nexrivium.com';
export const AFBOOSTER_SOURCE_ID = 'nxrv';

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
  '20258': 'enlisted',
  '20257': 'foundation-galactic-frontier',
  '20265': 'genshin-impact',
  '20111': 'infinity-kingdom',
  '20126': 'mu-dark-epoch',
  '20305': 'mech-arena',
  '20246': 'neverness-to-everness',
  '20309': 'neverness-to-everness',
  '20301': 'neverness-to-everness',
  '20236': 'nikke-goddess-of-victory',
  '20110': 'project-entropy',
  '20256': 'ragnarok-online',
  '20243': 'raid-shadow-legends',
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
};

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

export async function loadAfboosterOffers(db?: D1Database) {
  if (!db) return [] as Offer[];
  try {
    const row = await db.prepare("SELECT value FROM site_settings WHERE key = 'afbooster_gaming_offers'").first<{ value: string }>();
    const parsed = row?.value ? JSON.parse(row.value) : null;
    return Array.isArray(parsed?.offers) ? parsed.offers : [];
  } catch {
    return [] as Offer[];
  }
}

export function offersForSlug(offers: Offer[], slug: string) {
  const canonical = canonicalOfferSlug(slug);
  return offers.filter((offer) => offerGameSlug(offer) === canonical);
}

export function isGameAvailable(offers: Offer[], slug: string, country?: string | null) {
  return offersForSlug(offers, slug).some((offer) => isOfferAvailable(offer, country));
}

export function availableGameSlugs(offers: Offer[], country?: string | null) {
  return new Set(offers.filter((offer) => isOfferAvailable(offer, country)).map(offerGameSlug).filter(Boolean));
}
