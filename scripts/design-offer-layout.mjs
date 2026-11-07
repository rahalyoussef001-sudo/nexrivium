import {parseDocument} from 'htmlparser2';
import {findAll,replaceElement,removeElement,appendChild} from 'domutils';
import render from 'dom-serializer';
const art='https://nexrivium.com/media/endfield/2026-10-18/tw/shi-53.webp';
function creative(vertical=false,slot=''){
 return `<a href="#offer-preview" data-banner-preview aria-label="PLAY FREE — offre du jeu" class="v3-creative v3-creative--${vertical?'vertical':'horizontal'}${slot==='B3'?' rail-ad':''}" data-campaign-creative data-format="${vertical?'160x600':'728x146'}"${slot?` data-slot="${slot}"`:''}><img class="v3-creative-art" data-campaign-art src="${art}" alt="Arknights: Endfield" loading="lazy"><div class="v3-creative-copy"><strong data-campaign-title>Arknights: Endfield</strong><span data-campaign-platform>Windows PC · Free-to-play</span></div><span class="game-button">PLAY FREE</span></a>`;
}
export function offerLayout(html,article){
 html=html.replaceAll('colonne latérale de 300 px','colonne latérale de 160 px').replace('Une seule popup par visite','Popup des articles de jeux').replace('Proposition : après 45 secondes <b>et</b> 50 % de lecture, jamais immédiatement à l’arrivée. Dans la maquette, ouverture manuelle uniquement.','Articles de jeux : popup après 3 secondes. Bannière flottante à partir de 20 % du défilement, largeur maximale 728 px.').replace('Aucun déclenchement publicitaire après fermeture durant la même visite.','Une popup fermée ne revient pas sur le même article.');
 const dom=parseDocument(html);const all=predicate=>findAll(e=>e.type==='tag'&&predicate(e),dom.children);
 const replace=(node,markup)=>replaceElement(node,parseDocument(markup).children[0]);
 if(!article){
  for(const ad of all(e=>e.attribs['data-slot']==='H2'))removeElement(ad);
  for(const ad of all(e=>['H1','H3'].includes(e.attribs['data-slot'])))replace(ad,`<aside class="home-ad" data-slot="${ad.attribs['data-slot']}" aria-label="Publicité"><small>Publicité</small>${creative(ad.attribs['data-slot']==='H3')}</aside>`);
 }else{
  for(const ad of all(e=>['B1','B2'].includes(e.attribs['data-slot'])))replace(ad,`<aside class="ad-slot" data-game-ad data-slot="${ad.attribs['data-slot']}" aria-label="Publicité"><div class="ad-topline">Publicité</div>${creative()}</aside>`);
  for(const ad of all(e=>e.attribs['data-slot']==='B3'))replace(ad,creative(true,'B3'));
  const body=all(e=>e.name==='body')[0];
  const footer=parseDocument(`<aside class="v3-offer-footer" id="v3-offer-footer" aria-label="Publicité flottante" hidden><small>Publicité</small><button type="button" class="v3-offer-close" aria-label="Fermer la bannière">×</button>${creative()}</aside>`).children[0];appendChild(body,footer);
 }
 return render(dom,{encodeEntities:'utf8'});
}
