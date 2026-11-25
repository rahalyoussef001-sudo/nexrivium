import {canonicalOfferSlug, offerGameSlug, offerVisibilitySlugs, selectOffer} from './offer-geo';
import manifest from '../data/discovery-games.json';

/** An official download remains available when the partner offer cannot be used in this GEO. */
export function gamePlayTarget(game: {slug:string; officialUrl:string}, offer: Record<string,any>|undefined, placement:string, refPage?:string) {
  if(offer) {
    const id=String(offer.offerId||offer.id);
    const params=new URLSearchParams({offer:id,placement});
    if(refPage) params.set('ref_page', refPage);
    return {href:`/${game.slug}/play?${params}`,offerId:id,trackingSlug:game.slug,rel:'sponsored nofollow noopener'};
  }
  // PLAY FREE surfaces are promoted placements even when the destination is the official site.
  return {href:game.officialUrl,offerId:undefined,trackingSlug:undefined,rel:'sponsored nofollow noopener'};
}

export function catalogGames(offers: Record<string, any>[], country: string, placement = 'discovery_carousel', refPage?: string) {
  const visible = offerVisibilitySlugs(offers, country);
  const groups = new Map<string, Record<string, any>>();
  for (const offer of offers) {
    if (/opera|dhgate|stopwatt/i.test(offer.name || '')) continue;
    if (offer.category && !/gaming|games/i.test(offer.category)) continue;
    const slug = offerGameSlug(offer);
    if (!slug) continue;
    const known = manifest.find(game => game.slug === canonicalOfferSlug(slug));
    if (!known) continue;
    if (!groups.has(slug)) {
      const selected=selectOffer(offers,slug,country);
      // Known countries only surface games with a live partner offer there.
      if (visible && !selected) continue;
      groups.set(slug, {...known, offer:selected, play:gamePlayTarget(known,selected,placement,refPage)});
    }
  }
  return [...groups.values()];
}

export const discoveryManifest = manifest;
