import assert from 'node:assert/strict';
import {build} from 'esbuild';
const output=await build({
  entryPoints:['src/middleware.ts'],
  bundle:true,
  format:'esm',
  platform:'node',
  write:false,
  plugins:[{
    name:'middleware-test',
    setup(build){
      build.onResolve({filter:/^astro:middleware$/},()=>({path:'astro:middleware',namespace:'mock'}));
      build.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:'export const defineMiddleware = handler => handler;',loader:'js'}));
      build.onResolve({filter:/^cloudflare:workers$/},()=>({path:'cloudflare:workers',namespace:'cf'}));
      build.onLoad({filter:/.*/,namespace:'cf'},()=>({contents:'export const env = {};',loader:'js'}));
    },
  }],
});
const {onRequest}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].text).toString('base64'));
let checks=0;
for(const language of ['ja','ko','en','de','fr','it'])for(const country of ['JP','KR','US','MA']){
  const url=new URL(`https://nexrivium.com/${language}/guides/nte-steam-windows?gclid=qa&utm_source=google`);
  const request=new Request(url,{headers:{'cf-ipcountry':country,'accept-language':'en','user-agent':'Mozilla/5.0'}});
  let called=false;
  const response=await onRequest({url,request},async()=>{called=true;return new Response('{}',{headers:{'content-type':'application/json'}});});
  assert.equal(response.status,200);assert.equal(response.headers.get('location'),null);assert.equal(called,true);
  assert.equal(url.pathname,`/${language}/guides/nte-steam-windows`);assert.equal(url.searchParams.get('gclid'),'qa');checks++;
}
for(const country of ['MA','FR','JP','US']){
  const url=new URL('https://nexrivium.com/reviews/wuthering-waves');
  const request=new Request(url,{headers:{'cf-ipcountry':country,'user-agent':'Mozilla/5.0'}});
  let called=false;
  const response=await onRequest({url,request},async()=>{called=true;return new Response('{}',{headers:{'content-type':'application/json'}});});
  assert.equal(response.status,200);assert.equal(response.headers.get('location'),null);assert.equal(called,true);checks++;
}
console.log(`PASS: ${checks} language/country combinations preserve the chosen URL and attribution, without redirection. No network.`);
