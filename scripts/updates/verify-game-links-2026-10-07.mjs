import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir='audits/nexrivium/gsc/2026-10-07';
const changes=JSON.parse(await readFile(`${dir}/game-links-changes.json`,'utf8'));
const results=await Promise.all(changes.map(async row=>{
 const response=await fetch('https://nexrivium.com'+row.path);
 const html=await response.text();
 const official=row.officialLinks.every(url=>html.includes(`href="${url}"`));
 const legacy=/href="(?:https?:\/\/afb\.nexi?rivium\.com|\/go\/)/i.test(html);
 const partnerLinks=[...html.matchAll(/href="(\/[^"?#]+\/play[^\"]*)"/g)].map(m=>m[1]);
 assert.equal(response.status,200,row.path); assert.ok(official,row.path); assert.ok(!legacy,`Legacy link on ${row.path}`);
 return {path:row.path,status:response.status,officialLinksPresent:official,legacyLinks:legacy,partnerLinks:[...new Set(partnerLinks)]};
}));
await writeFile(`${dir}/game-links-live.json`,JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
