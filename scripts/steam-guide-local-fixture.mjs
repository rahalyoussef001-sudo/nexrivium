import {DatabaseSync} from 'node:sqlite';
import {writeFile,readFile} from 'node:fs/promises';
const path='.wrangler/state/v3/d1/miniflare-D1DatabaseObject/69c55a02ceb35d15802b071e075f585f1e9954e3cf4efcaaf1dbef3f86fab9e9.sqlite';
const backup='audits/nexrivium/paid-audit/2026-10-07/local-offer-fixture-backup.json';
const db=new DatabaseSync(path);
if(process.argv[2]==='restore'){
 const old=JSON.parse(await readFile(backup,'utf8'));
 if(old)db.prepare("UPDATE site_settings SET value=? WHERE key='afbooster_gaming_offers'").run(old.value);
 else db.prepare("DELETE FROM site_settings WHERE key='afbooster_gaming_offers'").run();
 console.log('Local offer fixture restored');
}else{
 const old=db.prepare("SELECT value FROM site_settings WHERE key='afbooster_gaming_offers'").get();
 await writeFile(backup,JSON.stringify(old||null));
 const value=JSON.stringify({offers:[{id:20246,status:'active',geos:['JP','KR','US','DE','AT','CH','GB','AU'],trafficConflict:false},{id:20116,status:'active',geos:['JP'],trafficConflict:false}]});
 db.prepare("INSERT INTO site_settings(key,value,updated_at) VALUES('afbooster_gaming_offers',?,CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(value);
 console.log('Synthetic fixtures installed in local D1 only; no tracking URLs');
}
db.close();
