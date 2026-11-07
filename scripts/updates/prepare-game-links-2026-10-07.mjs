import {readFile,writeFile} from 'node:fs/promises';
const dir='audits/nexrivium/gsc/2026-10-07';
const read=async file=>JSON.parse((await readFile(`${dir}/${file}`,'utf8')).replace(/^\uFEFF/,''));
const rows=[...(await read('game-links-before.json'))[0].results,...(await read('nte-links-before.json'))[0].results];
const games=(await read('game-catalog.json'))[0].results;
const targets={
 'once-human':{name:'Once Human',url:'https://www.oncehuman.game/'},
 'arknights-endfield':{name:'Arknights: Endfield',url:'https://endfield.gryphline.com/en-us/'},
 'neverness-to-everness':{name:'Neverness to Everness',url:'https://nte.perfectworld.com/'},
 'where-winds-meet':{name:'Where Winds Meet',url:'https://www.wherewindsmeetgame.com/'},
};
const q=v=>v===null?'NULL':`'${String(v).replaceAll("'","''")}'`;
let sql='-- Fix article/game associations and add official game links; preserve existing regional offer checks.\n',rollback='';
const changes=[];
for(const row of rows){
 const keys=row.slug==='nte-vs-once-human-comparison'?['neverness-to-everness','once-human']:[row.slug.includes('once-human')?'once-human':row.slug.includes('endfield')?'arknights-endfield':row.slug.includes('where-winds-meet')?'where-winds-meet':'neverness-to-everness'];
 let body=row.body_html||'';
 if(row.slug==='nte-tier-list') body=body.replace('Pre-register via the official partner link below to claim free character summon cards and begin pulling S-rank cleaners today.','Visit the official game website below to check download options and availability for your region.');
 // Remove old direct affiliate routes which bypass the current country/availability checks.
 body=body.replace(/href="https?:\/\/afb\.nexi?rivium\.com\/5J0D\/([^/]+)\/[^\"]*"/gi,(match,id)=>{
   const key={'2J1A2':'once-human','2J1A6':'arknights-endfield','2J2B7':'neverness-to-everness'}[id];
   return key?`href="${targets[key].url}"`:match;
 });
 body=body.replace(/href="\/go\/where-winds-meet[^\"]*"/g,`href="${targets['where-winds-meet'].url}"`);
 if(!body.includes('data-game-links="official"')) body+='\n<aside data-game-links="official" aria-label="Official game websites"><h2>Get the Game</h2><p>Use the official website to check supported platforms and download options for your region.</p><ul>'+keys.map(key=>`<li><a class="btn btn-primary" href="${targets[key].url}" target="_blank" rel="noopener noreferrer">${targets[key].name}: Official Website ↗</a></li>`).join('')+'</ul></aside>\n';
 const gameId=keys.length===1?games.find(g=>g.slug===keys[0])?.id:row.game_id;
 if(keys.length===1&&!gameId)throw Error('Missing canonical game');
 sql+=`UPDATE articles SET game_id=${gameId??'NULL'},body_html=${q(body)} WHERE id=${row.id} AND game_id IS ${row.game_id??'NULL'} AND body_html IS ${q(row.body_html)};\n`;
 rollback+=`UPDATE articles SET game_id=${row.game_id??'NULL'},body_html=${q(row.body_html)} WHERE id=${row.id} AND game_id IS ${gameId??'NULL'} AND body_html=${q(body)};\n`;
 changes.push({id:row.id,path:`/${row.category}/${row.slug}`,games:keys,gameId,oldGameId:row.game_id,officialLinks:keys.map(key=>targets[key].url)});
}
await writeFile('scripts/updates/game-links-2026-10-07.sql',sql);
await writeFile(`${dir}/game-links-rollback.sql`,rollback);
await writeFile(`${dir}/game-links-changes.json`,JSON.stringify(changes,null,2));
console.log(`Prepared ${changes.length} guarded article updates.`);
