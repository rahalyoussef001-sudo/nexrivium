// Native video players need byte ranges to seek without fetching the entire file.
export async function r2VideoResponse(bucket: Pick<R2Bucket, 'head' | 'get'>, key: string, request: Request) {
 const meta = await bucket.head(key);
 if (!meta) return new Response('Not found', {status:404});
 const headers = new Headers({'Content-Type':'video/mp4','Content-Length':String(meta.size),'Accept-Ranges':'bytes','ETag':meta.httpEtag,'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'});
 if (request.method === 'HEAD') return new Response(null, {headers});
 const raw = request.headers.get('range');
 const ifRange = request.headers.get('if-range');
 const range = raw && (!ifRange || ifRange === meta.httpEtag) ? /^bytes=(\d*)-(\d*)$/.exec(raw.trim()) : null;
 let offset = 0, end = meta.size - 1;
 if (range && (range[1] || range[2])) {
  if (range[1]) {offset=Number(range[1]); if(range[2])end=Math.min(Number(range[2]),end);}
  else {const suffix=Number(range[2]);offset=Math.max(0,meta.size-suffix);}
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(end) || offset>=meta.size || offset>end) {
   headers.set('Content-Range',`bytes */${meta.size}`);headers.delete('Content-Length');
   return new Response(null,{status:416,headers});
  }
  const length=end-offset+1;
  const obj=await bucket.get(key,{range:{offset,length}});
  if(!obj || !('body' in obj))return new Response('Not found',{status:404});
  headers.set('Content-Range',`bytes ${offset}-${end}/${meta.size}`);
  headers.set('Content-Length',String(length));
  return new Response(obj.body,{status:206,headers});
 }
 const obj=await bucket.get(key);
 if(!obj || !('body' in obj))return new Response('Not found',{status:404});
 return new Response(obj.body,{headers});
}
