import {readFile,writeFile} from 'node:fs/promises';
import {marked} from 'marked';
const q=v=>`'${v.replaceAll("'","''")}'`;
const changes=[{id:13,file:'8000hz',title:'8000Hz vs 1000Hz Mouse Polling: Latency Explained',dek:'What polling intervals do—and do not—tell you about mouse latency, with theoretical calculations and a practical comparison checklist.',description:'Understand 8000Hz vs 1000Hz mouse polling, theoretical report intervals, real-world latency limits and how to compare settings on your PC.'},{id:25,file:'handhelds',title:'Steam Deck OLED vs ROG Ally X vs Legion Go S: Specs',dek:'A sourced comparison of Steam Deck OLED, ROG Ally X (2024) and Legion Go S 8ARP1, with exact model names and buying checks.',description:'Compare Steam Deck OLED, ROG Ally X (2024) and Legion Go S 8ARP1 using official specifications, compatibility checks and clear testing limits.'}];
const before=JSON.parse((await readFile('audits/nexrivium/seo/seo-audit/2026-09-28/before-content.json','utf8')).replace(/^\uFEFF/,''))[0].results;
let sql='-- Targeted SEO/GEO corrections. Original rows saved with rollback SQL in the audit folder.\n';
for(const c of changes){const md=(await readFile(`content/seo-refresh-2026-09-28/${c.file}.md`,'utf8')).replace(/^\uFEFF/,'');const row=before.find(r=>r.id===c.id);sql+=`UPDATE articles SET title=${q(c.title)}, dek=${q(c.dek)}, meta_description=${q(c.description)}, body_md=${q(md)}, body_html=${q(await marked.parse(md))}, updated_at='2026-09-28' WHERE id=${c.id} AND slug=${q(row.slug)} AND hex(body_html)='${Buffer.from(row.body_html).toString('hex').toUpperCase()}';\n`;}
sql+="UPDATE articles SET draft=1, noindex=1, updated_at='2026-09-28' WHERE id=39 AND slug='review';\n";
await writeFile('scripts/updates/seo-geo-corrections-2026-09-28.sql',sql);
console.log('Prepared 3 guarded content updates.');
