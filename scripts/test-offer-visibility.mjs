import assert from 'node:assert/strict';
import {
  articleAllowedForCountry,
  filterArticlesForCountry,
  offerVisibilitySlugs,
  availableGameSlugs,
} from '../src/lib/offer-geo.ts';

const offers = [
  {id:'20331',name:'Endfield',status:'active',geos:['JP','US'],payouts:[]},
  {id:'20246',name:'NTE',status:'active',geos:['JP','US','DE'],payouts:[]},
  {id:'20111',name:'Infinity Kingdom',status:'active',geos:['US'],payouts:[]},
  {id:'20258',name:'Enlisted',status:'paused',geos:['JP','US'],payouts:[]},
];

assert.equal(offerVisibilitySlugs(offers,'XX'),null);
assert.deepEqual([...availableGameSlugs(offers,'JP')].sort(),['arknights-endfield','neverness-to-everness']);
assert.deepEqual([...offerVisibilitySlugs(offers,'JP')].sort(),['arknights-endfield','neverness-to-everness']);
assert.ok(offerVisibilitySlugs(offers,'US').has('infinity-kingdom'));
assert.ok(!offerVisibilitySlugs(offers,'JP').has('infinity-kingdom'));
assert.ok(!offerVisibilitySlugs(offers,'JP').has('enlisted'));

const jp = offerVisibilitySlugs(offers,'JP');
assert.equal(articleAllowedForCountry('arknights-endfield',jp),true);
assert.equal(articleAllowedForCountry('infinity-kingdom',jp),false);
assert.equal(articleAllowedForCountry(null,jp),true);
assert.equal(articleAllowedForCountry(undefined,null),true);

const cards = [
  {title:'Endfield',gameSlug:'arknights-endfield'},
  {title:'Infinity',gameSlug:'infinity-kingdom'},
  {title:'GPU guide',gameSlug:null},
];
assert.deepEqual(filterArticlesForCountry(cards,jp).map(c=>c.title),['Endfield','GPU guide']);
assert.equal(filterArticlesForCountry(cards,null).length,3);

console.log('PASS offer visibility: JP only sees partner-available game articles');
