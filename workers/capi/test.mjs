import assert from 'node:assert/strict';
import worker from './index.mjs';
const env={META_ACCESS_TOKEN:'test-secret',PIXEL_ID:'1055643533965728',GRAPH_VERSION:'v26.0',ALLOWED_ORIGINS:'https://afb.nexrivium.com',TEST_EVENT_CODE:'TEST80247',LIMITER:{limit:async()=>({success:true})}};
const sample={game:'nte',event_name:'go2offer',event_id:'nte-12345678',event_time:Math.floor(Date.now()/1000),event_source_url:'https://afb.nexrivium.com/lp/test/?private=redacted',fbp:'fb.1.123456.654321'};
const request=(body=sample,origin='https://afb.nexrivium.com')=>new Request('https://relay.test/events',{method:'POST',headers:{Origin:origin,'CF-Connecting-IP':'192.0.2.1','User-Agent':'unit-test'},body:JSON.stringify(body)});
let sent;
globalThis.fetch=async(_url,options)=>{sent=JSON.parse(options.body);assert.equal(options.headers.Authorization,'Bearer test-secret');return Response.json({events_received:1});};
assert.equal((await worker.fetch(request({},'https://evil.test'),env)).status,403);
assert.equal((await worker.fetch(request({...sample,event_name:'Purchase'}),env)).status,400);
assert.equal((await worker.fetch(request({...sample,event_source_url:'https://evil.test'}),env)).status,400);
assert.equal((await worker.fetch(request({...sample,event_id:'mech-12345678'}),env)).status,400);
assert.equal((await worker.fetch(request({...sample,extra:'x'.repeat(5000)}),env)).status,400);
for(const game of ['nte','mech','endfield']) {
 const r=await worker.fetch(request({...sample,game,event_id:game+'-12345678'}),env);
 assert.equal(r.status,200);assert.equal(sent.data[0].event_id,game+'-12345678');assert.equal(sent.data[0].user_data.client_ip_address,'192.0.2.1');assert.ok(!sent.data[0].event_source_url.includes('?'));assert.ok(!sent.test_event_code);
}
await worker.fetch(request({...sample,test_event_code:'TEST80247'}),env);assert.equal(sent.test_event_code,'TEST80247');
for (const country of ['DE','JP','GB',null,'XX','T1']) {
 const req=request({...sample,geo_country:'US',offer_id:'spoofed'});
 Object.defineProperty(req,'cf',{value:{country}});
 await worker.fetch(req,env);
 assert.equal(sent.data[0].custom_data.geo_country,['DE','JP','GB'].includes(country)?country:'UNKNOWN');
 assert.equal(sent.data[0].custom_data.offer_id,'neverness-to-everness');
}
const contextRequest=new Request('https://relay.test/context',{headers:{Origin:'https://afb.nexrivium.com'}});
Object.defineProperty(contextRequest,'cf',{value:{country:'KR'}});
const contextResponse=await worker.fetch(contextRequest,env);
assert.equal((await contextResponse.json()).geo_country,'KR');
assert.equal(contextResponse.headers.get('Cache-Control'),'no-store');
globalThis.fetch=async()=>Response.json({error:{code:190}},{status:400});assert.equal((await worker.fetch(request(),env)).status,502);
console.log('PASS: origins, payload limits, validation, three games, Meta mapping, test mode, upstream rejection');
