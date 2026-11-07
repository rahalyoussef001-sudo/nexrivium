import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';
import {offerGameSlug, selectOffer, canonicalOfferSlug, offerPlatform} from '../src/lib/offer-geo.ts';
const manifest=JSON.parse(fs.readFileSync('src/data/discovery-games.json','utf8'));
const snapshot=JSON.parse(JSON.parse(fs.readFileSync('scratch/v3-release-20261030/catalog.json','utf8')).result.content[0].text);
let source=fs.readFileSync('src/lib/discovery-games.ts','utf8').replace(/^import .*;$/gm,'').replaceAll('export ','');
source=ts.transpile(source,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None});
const context={manifest,offerGameSlug,selectOffer,canonicalOfferSlug,URLSearchParams};
vm.createContext(context);vm.runInContext(source+';globalThis.run=catalogGames',context);
const games=context.run(snapshot.offers,'US');
assert.equal(games.length,23);
assert.equal(new Set(games.map(g=>g.slug)).size,games.length,'One card per game, not per regional offer');
assert.ok(!games.some(g=>/opera|dhgate|stopwatt/i.test(g.name)));
assert.ok(games.some(g=>g.slug==='once-human'));
assert.ok(!games.some(g=>g.slug==='mech-arena'),'Reassigned offer must not advertise Mech Arena');
assert.equal(offerGameSlug({id:20305,name:'Once Human- WIN'}),'once-human');
assert.equal(offerPlatform('20305'),'windows');
assert.equal(selectOffer(snapshot.offers,'mech-arena','US','20305'),undefined);
assert.equal(offerGameSlug({id:20305}),'once-human');
assert.equal(offerGameSlug({id:20305,name:'Mech Arena'}),'');
assert.equal(String(selectOffer(snapshot.offers,'raid-shadow-legends','US')?.id),'20330');
assert.equal(String(selectOffer([{id:20331,status:'active',geos:['US']}],'arknights-endfield','US')?.id),'20331','Keep the owner-approved Windows/GRYPHLINK offer');
assert.equal(selectOffer([{id:20333,status:'active',geos:['US']}],'arknights-endfield','US'),undefined,'The removed Steam offer must not be selected');
assert.ok(context.run(snapshot.offers,'XX').every(g=>!g.offer),'Unknown countries keep editorial cards but no partner CTA');
for(const country of ['XX','US','FR','JP','BR']) {
  const regional=context.run(snapshot.offers,country);
  assert.equal(regional.length,23);
  for(const game of regional) {
    assert.ok(game.play.href,`${game.slug}: PLAY FREE always has a destination`);
    if(game.offer) {
      assert.ok(game.play.href.startsWith(`/${game.slug}/play?`));
      assert.equal(game.play.offerId,String(game.offer.offerId||game.offer.id));
    } else {
      assert.equal(game.play.href,game.officialUrl);
      assert.equal(new URL(game.play.href).protocol,'https:');
      assert.equal(game.play.offerId,undefined,'Official fallback must not look like an affiliate conversion');
      assert.equal(game.play.trackingSlug,undefined);
    }
  }
}
console.log('PASS current discovery catalog: 23 unique games, no non-game offers, current identity, GEO-gated CTA');
console.log('PASS PLAY FREE: all 23 games across 5 countries retain a valid eligible-offer or official destination');
