import {mkdir,writeFile} from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
const dir='audits/nexrivium/media/2026-10-07';
await mkdir(dir,{recursive:true});
const items=[
 {name:'endfield-official-trailer-20261006.mp4',url:'https://web-static.hg-cdn.com/upload/video/20261006/0de5fa0d6af31fb72ee1b1f931f68d19.mp4',context:'Official media section, Sanctuaire d’encre version trailer, October 6, 2026'},
 {name:'endfield-official-site-film.mp4',url:'https://web-static.hg-cdn.com/endfield/official-v4/_next/static/media/video/01.1e0eb1.mp4',context:'Video source present in the official website DOM'},
 {name:'endfield-official-trailer-20261006.jpg',url:'https://web-static.hg-cdn.com/upload/image/20261006/93867eefbdabde767510b5a15d604848.jpg',context:'Official trailer poster'}
];
for(const item of items){
 const r=await fetch(item.url);if(!r.ok||!r.body)throw Error(`Download HTTP ${r.status}`);
 item.contentType=r.headers.get('content-type');item.bytes=r.headers.get('content-length');
 await pipeline(Readable.fromWeb(r.body),createWriteStream(`${dir}/${item.name}`));
 console.log(JSON.stringify({name:item.name,bytes:item.bytes,contentType:item.contentType}));
}
await writeFile(`${dir}/official-video-sources.json`,JSON.stringify({sourcePage:'https://endfield.gryphline.com/fr-fr?source=OOM#information',checkedAt:new Date().toISOString(),items},null,2));
