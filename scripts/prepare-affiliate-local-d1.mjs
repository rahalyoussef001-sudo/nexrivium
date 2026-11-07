import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync,existsSync} from 'node:fs';
const file='69c55a02ceb35d15802b071e075f585f1e9954e3cf4efcaaf1dbef3f86fab9e9.sqlite';
const target='scratch/affiliate-d1-local-state/v3/d1/miniflare-D1DatabaseObject';
mkdirSync(target,{recursive:true});
const destination=`${target}/${file}`;
if(!existsSync(destination)){
 const source=new DatabaseSync(`.wrangler/state/v3/d1/miniflare-D1DatabaseObject/${file}`);
 source.prepare('VACUUM INTO ?').run(destination);source.close();
}
const db=new DatabaseSync(destination);
if(!db.prepare('PRAGMA table_info(articles)').all().some(x=>x.name==='route_path'))db.exec(readFileSync('migrations/0005_editorial_routes.sql','utf8'));
db.exec(readFileSync('migrations/0006_translation_jobs.sql','utf8'));
db.exec('BEGIN');
try{
 db.exec(readFileSync('audits/nexrivium/affiliate-d1-2026-10-28/import-articles.sql','utf8'));
 // Refresh captured markup only inside this agent-owned, disposable QA database.
 const staging=new DatabaseSync(':memory:');
 staging.exec(readFileSync('migrations/0000_dry_bill_hollister.sql','utf8'));
 staging.exec(readFileSync('migrations/0005_editorial_routes.sql','utf8'));
 staging.exec("INSERT INTO categories(id,slug,name) VALUES(1,'guides','Guides')");
 staging.exec(readFileSync('audits/nexrivium/affiliate-d1-2026-10-28/import-articles.sql','utf8'));
 for(const row of staging.prepare('SELECT route_path,body_html,body_md,published_at,updated_at FROM articles WHERE route_path IS NOT NULL').all())db.prepare('UPDATE articles SET body_html=?,body_md=?,published_at=?,updated_at=? WHERE route_path=?').run(row.body_html,row.body_md,row.published_at,row.updated_at,row.route_path);
 staging.close();
 if(existsSync('audits/nexrivium/affiliate-d1-2026-10-28/translation-queue.sql'))db.exec(readFileSync('audits/nexrivium/affiliate-d1-2026-10-28/translation-queue.sql','utf8'));
 // No partner URLs or optional server marketing tokens in this fixture.
 const catalog=JSON.parse(readFileSync('scratch/affiliate-current-site-20261028.json','utf8')).catalog.data;
 const offers=catalog.offers.map(o=>({...o,trackingLink:`https://afb.nexrivium.com/local-fixture-${o.id}`}));
 db.prepare("INSERT INTO site_settings(key,value,updated_at) VALUES('afbooster_gaming_offers',?,CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(JSON.stringify({offers}));
 db.exec('COMMIT');
}catch(e){db.exec('ROLLBACK');throw e;}
console.log(JSON.stringify({localOnly:true,articleCount:db.prepare('SELECT COUNT(*) n FROM articles WHERE route_path IS NOT NULL').get().n,destination}));
db.close();
