import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import ts from 'typescript';

// Exercise the actual Astro server frontmatter with real routing/catalog helpers.
const bundled = await build({stdin:{contents:[
  "export * from './src/lib/offer-geo.ts';",
  "export * from './src/lib/discovery-games.ts';",
  "export * from './src/lib/game-creatives.ts';",
  "export * from './src/lib/automated-visitor.ts';",
].join('\n'),resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'});
const helpers = await import('data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64'));
const source = await readFile('src/components/OfferSurface.astro','utf8');
const frontmatter = source.split(/^---\s*$/m)[1];
const js = ts.transpileModule(frontmatter,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
const resolve = new AsyncFunction('require','exports','Astro',js+'\nreturn {slug,format,href,offerPlacement,show:Boolean(show),id,lang,creative};');
const offers = [{id:20246,status:'active',geos:['FR'],trackingLink:'https://afb.nexrivium.com/fixture-win'}];
const DB = {prepare(){return {async first(){return {value:JSON.stringify({offers})};}};}};
const requireHelper = name => name === 'cloudflare:workers' ? {env:{DB}} : helpers;
let cases = 0;
for (const country of ['FR','JP']) for (const format of ['hero-cta','horizontal','vertical','footer','popup']) {
  const placement = format === 'hero-cta' ? 'hero_spotlight' : 'B1';
  const props = {format,game:'nte',placement,currentPage:'/fr/guides/nte-steam-windows',language:'fr',available:true};
  const request = new Request('https://nexrivium.com/fr/guides/nte-steam-windows',{headers:{'cf-ipcountry':country,'user-agent':'Mozilla/5.0 Windows NT 10.0'}});
  const result = await resolve(requireHelper,{}, {props,request,url:new URL(request.url)});
  assert.equal(result.slug,'neverness-to-everness');
  assert.equal(result.lang,'fr');
  assert.equal(result.show,format === 'popup' && country === 'FR');
  if (country === 'FR') {
    const target = new URL(result.href,'https://nexrivium.com');
    assert.equal(target.pathname,'/neverness-to-everness/play');
    assert.equal(target.searchParams.get('offer'),'20246');
    assert.equal(target.searchParams.get('placement'),result.offerPlacement);
    assert.equal(target.searchParams.get('ref_page'),'/fr/guides/nte-steam-windows');
  } else {
    assert.equal(result.id,'');
    assert.equal(result.href,helpers.discoveryManifest.find(g=>g.slug==='neverness-to-everness').officialUrl);
  }
  cases++;
}
for (const userAgent of ['NexriviumDesignAuditBot/1.0','HeadlessChrome/130.0']) {
  const request = new Request('https://nexrivium.com/',{headers:{'cf-ipcountry':'FR','user-agent':userAgent}});
  const result = await resolve(requireHelper,{}, {props:{format:'popup',game:'nte',available:true},request,url:new URL(request.url)});
  assert.equal(result.show,false,'Automated visitors never trigger a popup');
  cases++;
}
console.log(`PASS OfferSurface: ${cases} actual resolution cases, five formats, GEO fallback, aliases, placement/ref_page and automated visitors`);
