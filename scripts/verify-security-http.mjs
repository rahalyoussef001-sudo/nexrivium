import assert from 'node:assert/strict';
const base=process.argv[2] || 'http://127.0.0.1:4331';
for (const [path,status] of [['/cookies',200],['/api/admin/site-settings',401],['/api/mcp',200],['/api/mcp/sse',410],['/api/mcp/messages',410],['/admin.html',200]]) {
  const response=await fetch(base+path,{signal:AbortSignal.timeout(10000)});
  assert.equal(response.status,status,path);
  assert.equal(response.headers.get('X-Content-Type-Options'),'nosniff',path);
  assert.ok(response.headers.get('Content-Security-Policy')?.includes("object-src 'none'"),path);
  if(path !== '/cookies') assert.ok(response.headers.get('Cache-Control')?.includes('no-store'),path);
  if(path === '/api/mcp') {
    const data=await response.json();
    assert.deepEqual(data.endpoints,{jsonRpc:'/api/mcp'});
  } else await response.body?.cancel();
}
console.log('PASS: six local HTTP endpoints, SSR/static security headers, private caching, JSON-RPC discovery and SSE retirement');
