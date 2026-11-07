const offerIds = { nte: 'neverness-to-everness', mech: 'mech-arena', endfield: 'arknights-endfield' };
function countryOf(request) {
  const country = request.cf?.country;
  return typeof country === 'string' && /^[A-Z]{2}$/.test(country) && !['XX','T1'].includes(country) ? country : 'UNKNOWN';
}
const games = { nte: 'Neverness to Everness', mech: 'Mech Arena', endfield: 'Arknights: Endfield' };

async function boundedJson(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('body');
  let size = 0;
  const chunks = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 4096) { await reader.cancel(); throw new Error('size'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return JSON.parse(new TextDecoder().decode(bytes));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/health' && request.method === 'GET') {
      return Response.json({ ready: Boolean(env.META_ACCESS_TOKEN) }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const origin = request.headers.get('Origin');
    const allowed = env.ALLOWED_ORIGINS.split(',');
    if (!allowed.includes(origin)) return new Response('Forbidden', { status: 403 });
    const headers = { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin', 'Cache-Control': 'no-store',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
    const reply = (data, status = 200) => Response.json(data, { status, headers });
    if (url.pathname === '/context' && request.method === 'GET') return reply({ geo_country: countryOf(request) });
    if (url.pathname !== '/events') return reply({ error: 'not_found' }, 404);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return reply({ error: 'method' }, 405);
    if (!env.META_ACCESS_TOKEN) return reply({ error: 'not_configured' }, 503);
    const ip = request.headers.get('CF-Connecting-IP');
    if (!(await env.LIMITER.limit({ key: ip || 'unknown' })).success) return reply({ error: 'rate_limit' }, 429);
    let body, source;
    try {
      body = await boundedJson(request);
      source = new URL(body.event_source_url);
      if (source.origin !== origin || source.username || source.password ||
          !Object.hasOwn(games, body.game) || body.event_name !== 'go2offer' ||
          typeof body.event_id !== 'string' || !/^(nte|mech|endfield)-[a-zA-Z0-9-]{8,100}$/.test(body.event_id) ||
          !body.event_id.startsWith(body.game + '-') ||
          !Number.isInteger(body.event_time) || Math.abs(Date.now()/1000 - body.event_time) > 600) throw new Error('invalid');
      if (body.test_event_code && body.test_event_code !== env.TEST_EVENT_CODE) throw new Error('test');
    } catch { return reply({ error: 'invalid_event' }, 400); }
    const user_data = { client_user_agent: (request.headers.get('User-Agent') || '').slice(0,1024) };
    if (ip) user_data.client_ip_address = ip;
    for (const key of ['fbp', 'fbc']) {
      if (typeof body[key] === 'string' && /^fb\.\d+\.\d+\.[A-Za-z0-9_.-]{1,500}$/.test(body[key])) user_data[key] = body[key];
    }
    // Only the page path is forwarded; arbitrary query strings may contain private data.
    const payload = { data: [{ event_name: 'go2offer', event_time: body.event_time,
      event_id: body.event_id, action_source: 'website', event_source_url: source.origin + source.pathname,
      user_data, custom_data: { content_name: games[body.game], content_category: 'Gaming Offer', offer_id: offerIds[body.game], geo_country: countryOf(request) } }] };
    if (body.test_event_code) payload.test_event_code = body.test_event_code;
    try {
      // One transient retry, retaining event_id so Meta can deduplicate it.
      for (let attempt = 0; attempt < 2; attempt++) {
        const response = await fetch(`https://graph.facebook.com/${env.GRAPH_VERSION}/${env.PIXEL_ID}/events`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.META_ACCESS_TOKEN}` },
          body: JSON.stringify(payload), signal: AbortSignal.timeout(8000)
        });
        const result = await response.json();
        if (response.ok && result.events_received === 1) {
          console.log(JSON.stringify({ type: 'capi_accepted', game: body.game, event_id: body.event_id, test: Boolean(body.test_event_code) }));
          return reply({ accepted: true, events_received: 1, event_id: body.event_id });
        }
        if (attempt === 0 && (response.status >= 500 || response.status === 429)) continue;
        console.error(JSON.stringify({ type: 'capi_rejected', code: result.error?.code, subcode: result.error?.error_subcode, trace: result.fbtrace_id || result.error?.fbtrace_id }));
        return reply({ accepted: false, error: 'meta_rejected', code: result.error?.code }, 502);
      }
    } catch { console.error(JSON.stringify({ type: 'capi_network_error' })); }
    return reply({ accepted: false, error: 'upstream_unavailable' }, 502);
  }
};
