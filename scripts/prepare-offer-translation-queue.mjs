import {readFileSync,writeFileSync} from 'node:fs';
import {suggestedOfferLanguages} from '../src/lib/offer-languages.ts';
const manifest=JSON.parse(readFileSync('audits/nexrivium/affiliate-d1-2026-10-28/content-manifest.json','utf8'));
const offers=JSON.parse(readFileSync('scratch/affiliate-current-site-20261028.json','utf8')).catalog.data.offers;
const groups=new Map();for(const a of manifest.articles){const v=groups.get(a.group)||[];v.push(a);groups.set(a.group,v);}
const quote=s=>"'"+String(s).replaceAll("'","''")+"'";const jobs=[],unresolved=[],sql=[];
for(const [group,variants] of groups){
 const source=variants.find(v=>v.language==='en')||variants[0];
 const offer=offers.find(o=>String(o.offerId||o.id)===source.offerId);if(!offer){unresolved.push({group,reason:'offer missing'});continue;}
 const languages=new Map();for(const geo of offer.geos||[]){const targets=suggestedOfferLanguages(geo);if(!targets.length){unresolved.push({group,geo,reason:'WW or country language policy requires review'});continue;}for(const l of targets){const countries=languages.get(l)||[];countries.push(geo);languages.set(l,countries);}}
 for(const [language,countries]of languages){if(variants.some(v=>v.language===language))continue;
 const job={group,sourcePath:source.path,sourceChecksum:source.sha256,targetLanguage:language,countries,status:'pending'};jobs.push(job);
 sql.push(`INSERT INTO article_translation_jobs(source_article_id,translation_group,target_language,countries,source_checksum) SELECT id,${quote(group)},${quote(language)},${quote(JSON.stringify(countries))},${quote(source.sha256)} FROM articles WHERE route_path=${quote(source.path)} AND draft=0 ON CONFLICT(translation_group,target_language) DO NOTHING;`);
 }
}
const base='audits/nexrivium/affiliate-d1-2026-10-28/';
writeFileSync(base+'translation-queue.json',JSON.stringify({preparedAt:new Date().toISOString(),status:'DRAFT_LANGUAGE_POLICY_NOT_PUBLISHED',method:'CLDR likely language plus explicit multilingual overrides; review coverage before enabling generation',jobs,unresolved},null,2));
writeFileSync(base+'translation-queue.sql',sql.join('\n')+'\n');
console.log(JSON.stringify({plannedDrafts:jobs.length,unresolvedGeoPolicies:unresolved.length,remoteWrites:0,providerEnabled:false}));
