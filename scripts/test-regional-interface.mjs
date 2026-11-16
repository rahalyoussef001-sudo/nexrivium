import assert from 'node:assert/strict';
import {build} from 'esbuild';

const compiled=await build({entryPoints:['src/lib/regional-editions.ts'],bundle:true,platform:'node',format:'esm',write:false});
const {regionalLabel}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].text).toString('base64'));
assert.equal(regionalLabel('Trust &amp; Legal','en'),'Trust & legal');
assert.equal(regionalLabel('Trust &amp; Legal','fr'),'Transparence et mentions légales');
assert.equal(regionalLabel(' Hardware &amp; GPU Benchmarks ','fr'),' Matériel et tests GPU ');
assert.equal(regionalLabel('Industry &amp; Tech News','en'),'Industry & tech news');
assert.equal(regionalLabel('Search guides and games','fr'),'Rechercher un guide ou un jeu');
assert.equal(regionalLabel('Games','fr'),'Jeux');
assert.equal(regionalLabel('Games','ja'),'ゲーム');
assert.equal(regionalLabel('5 PC games','fr'),'5 jeux PC');
assert.equal(regionalLabel('An unlisted article title','fr'),'An unlisted article title');
console.log('PASS regional interface: escaped ampersands, translated header/footer, whitespace, game counts, unchanged editorial text');
