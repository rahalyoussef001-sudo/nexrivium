import assert from 'node:assert/strict';
import {r2VideoResponse} from '../src/lib/r2-video-response.ts';
const data=new TextEncoder().encode('0123456789');
const bucket={head:async key=>key==='missing'?null:{size:10,httpEtag:'"test"'},get:async(key,options)=>({body:data.slice(options?.range?.offset??0,options?.range?(options.range.offset+options.range.length):10)})};
for(const [range,status,expected,contentRange] of [['bytes=2-5',206,'2345','bytes 2-5/10'],['bytes=7-',206,'789','bytes 7-9/10'],['bytes=-3',206,'789','bytes 7-9/10'],['bytes=0-99',206,'0123456789','bytes 0-9/10'],['bytes=20-',416,'','bytes */10'],['bytes=-0',416,'','bytes */10'],['invalid',200,'0123456789',null]]){
 const r=await r2VideoResponse(bucket,'test',new Request('https://example.com/video',{headers:{range}}));
 assert.equal(r.status,status);assert.equal(await r.text(),expected);assert.equal(r.headers.get('content-range'),contentRange);
}
const head=await r2VideoResponse(bucket,'test',new Request('https://example.com/video',{method:'HEAD'}));assert.equal(await head.text(),'');assert.equal(head.headers.get('content-length'),'10');
const mismatch=await r2VideoResponse(bucket,'test',new Request('https://example.com/video',{headers:{range:'bytes=2-5','if-range':'"changed"'}}));assert.equal(mismatch.status,200);assert.equal(await mismatch.text(),'0123456789');
assert.equal((await r2VideoResponse(bucket,'missing',new Request('https://example.com/video'))).status,404);
console.log('10 video response checks passed: seek, suffix, bounds, HEAD, If-Range, missing file');
