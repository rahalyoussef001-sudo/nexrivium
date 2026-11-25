import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';
import {offerGameSlug, selectOffer, canonicalOfferSlug, offerPlatform, offerVisibilitySlugs} from '../src/lib/offer-geo.ts';
const manifest=JSON.parse(fs.readFileSync('src/data/discovery-games.json','utf8'));
const snapshot=JSON.parse(JSON.parse(fs.readFileSync('scratch/v3-release-20261030/catalog.json','utf8')).result.content[0].text);
let source=fs.readFileSync('src/lib/discovery-games.ts','utf8').replace(/^import .*;$/gm,'').replaceAll('export ','');
source=ts.transpile(source,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None});
const context={manifest,offerGameSlug,selectOffer,canonicalOfferSlug,offerVisibilitySlugs,URLSearchParams};
vm.createContext(context);vm.runInContext(source+';globalThis.run=catalogGames',context);
const games=context.run(snapshot.offers,'US');
assert.ok(games.length>0 && games.length<=23);
assert.equal(new Set(games.map(g=>g.slug)).size,games.length,'One card per game, not per regional offer');
assert.ok(!games.some(g=>/opera|dhgate|stopwatt/i.test(g.name)));
assert.ok(games.some(g=>g.slug==='once-human'));
assert.ok(!games.some(g=>g.slug==='mech-arena'),'Reassigned offer must not advertise Mech Arena');
assert.ok(games.every(g=>g.offer),'US catalog only lists partner-available games');
assert.equal(offerGameSlug({id:20305,name:'Once Human- WIN'}),'once-human');
assert.equal(offerPlatform('20305'),'windows');
assert.equal(selectOffer(snapshot.offers,'mech-arena','US','20305'),undefined);
assert.equal(offerGameSlug({id:20305}),'once-human');
assert.equal(offerGameSlug({id:20305,name:'Mech Arena'}),'');
assert.equal(String(selectOffer(snapshot.offers,'raid-shadow-legends','US')?.id),'20330');
assert.equal(String(selectOffer([{id:20331,status:'active',geos:['US']}],'arknights-endfield','US')?.id),'20331','Keep the owner-approved Windows/GRYPHLINK offer');
assert.equal(selectOffer([{id:20333,status:'active',geos:['US']}],'arknights-endfield','US'),undefined,'The removed Steam offer must not be selected');
assert.ok(context.run(snapshot.offers,'XX').every(g=>!g.offer),'Unknown countries keep editorial cards but no partner CTA');
assert.equal(context.run(snapshot.offers,'XX').length,23,'Unknown GEO keeps the full editorial catalog');
for(const country of ['US','FR','JP','BR']) {
  const regional=context.run(snapshot.offers,country);
  assert.ok(regional.length>0 && regional.length<=23,`${country}: only available partner games`);
  for(const game of regional) {
    assert.ok(game.offer,`${country}/${game.slug}: known GEO requires a live partner offer`);
    assert.ok(game.play.href.startsWith(`/${game.slug}/play?`));
    assert.equal(game.play.offerId,String(game.offer.offerId||game.offer.id));
  }
}
const japan=context.run(snapshot.offers,'JP').map(g=>g.slug).sort();
assert.ok(japan.includes('arknights-endfield'));
assert.ok(japan.includes('neverness-to-everness'));
assert.ok(!japan.includes('infinity-kingdom'),'JP must not list games without a Japan offer');
const gamesHub=context.run(snapshot.offers,'US','games_hub','/games');
assert.ok(gamesHub.length>0);
for(const game of gamesHub) {
  const url=new URL(game.play.href,'https://nexrivium.com');
  assert.equal(url.searchParams.get('placement'),'games_hub');
  assert.equal(url.searchParams.get('ref_page'),'/games');
}
console.log(`PASS current discovery catalog: XX=${context.run(snapshot.offers,'XX').length}, JP=${japan.length} offer-gated games`);
console.log('PASS PLAY FREE: known GEOs only list partner-available games; XX keeps official fallbacks');
