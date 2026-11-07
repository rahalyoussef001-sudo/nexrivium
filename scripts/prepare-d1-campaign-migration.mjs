import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import sanitizeHtml from 'sanitize-html';
import {createHash} from 'node:crypto';
import {parseDocument} from 'htmlparser2';
import {findAll,removeElement,getOuterHTML,textContent} from 'domutils';

// Offline preparation only. Never writes to remote D1 and never overwrites an existing article.
const capture=JSON.parse(readFileSync(process.argv[2]||'scratch/campaign-source-capture-20261028.json','utf8'));
const games={
 'mech-arena-desktop-installation':['mech-arena','Mech Arena','20305'],
 'where-winds-meet-windows-installation':['where-winds-meet','Where Winds Meet','20109'],
 'endfield-pc-installation':['arknights-endfield','Arknights: Endfield','20333'],
 'nte-steam-windows':['neverness-to-everness','Neverness to Everness','20246'],
 'genshin-impact-windows-installation':['genshin-impact','Genshin Impact','20265'],
 'raid-shadow-legends-pc':['raid-shadow-legends','RAID: Shadow Legends','20243'],
};
const quote=v=>v==null?'NULL':"'"+String(v).replaceAll("'","''")+"'";
const now=new Date().toISOString().slice(0,10);const inserts=[];const manifest=[];
for(const page of capture.pages){
 if(page.status!==200||!page.body)throw Error('Cannot migrate unavailable page '+page.path);
 const [,language,category,slug]=page.path.split('/');
 if(category!=='guides'||!games[slug])throw Error('Unrecognized captured route '+page.path);
 const [game,name,offer]=games[slug];
 const published=['genshin-impact-windows-installation','raid-shadow-legends-pc'].includes(slug)?null:page.published.slice(0,10);
 const doc=parseDocument(page.body);
 for(const element of findAll(e=>e.type==='tag',doc.children)){
   const cls=element.attribs?.class||'';
   if(element.name==='nav'&&findAll(e=>e.name==='a'&&/^(?:https:\/\/nexrivium\.com)?\/[a-z]{2,3}(?:-[a-z0-9]+)?\/(?:guides|reviews|hardware|news)\//i.test(e.attribs.href||''),element.children).length>1){removeElement(element);continue;}
   if(/\bgame-footer-banner\b/.test(cls)){removeElement(element);continue;}
   if(element.name==='p'&&(/\bavailability\b/.test(cls)||/\bplatform\b/.test(cls)&&textContent(element).includes('unavailable in your region'))){removeElement(element);continue;}
   if(element.name==='a'){
     let ancestor=element.parent,banner=/(?:_guide_sidebar_[01]|_guide_leaderboard|jp_genshin_sidebar)$/.test(element.attribs['data-placement']||'');
     while(ancestor&&ancestor.type!=='root'){
       if(/(?:banner|creative|ad-slot)/.test(ancestor.attribs?.class||''))banner=true;
       ancestor=ancestor.parent;
     }
     if(banner){
       const placement=element.attribs['data-placement']||'article_banner';
       Object.assign(element.attribs,{href:`/${game}/play?offer=${offer}&placement=${encodeURIComponent(placement)}&ref_page=${encodeURIComponent(page.path)}`,'data-offer-id':offer,'data-tracking-slug':game,'data-placement':placement,rel:'sponsored nofollow noopener',target:'_blank'});
     }
   }
 }
 const body=getOuterHTML(doc).replace(/^<main\b/,'<div').replace(/<\/main>\s*$/,'</div>');
 if(/<script\b|\son\w+\s*=/i.test(body))throw Error('Executable content in capture '+page.path);
 const text=sanitizeHtml(body,{allowedTags:[],allowedAttributes:{}}).trim();
 if(text.length<300||!/<h1\b/.test(body))throw Error('Incomplete editorial capture '+page.path);
 const internalSlug=slug+'--'+language;
 inserts.push(`INSERT INTO games(slug,name) VALUES(${quote(game)},${quote(name)}) ON CONFLICT(slug) DO NOTHING;`);
 inserts.push(`INSERT INTO articles(slug,title,dek,body_md,body_html,category_id,game_id,cover,cover_alt,reading_time,published_at,updated_at,meta_description,canonical,draft,noindex,language,route_path,translation_group,offer_id,article_template)
 SELECT ${[internalSlug,page.title,page.description,body,body].map(quote).join(',')},(SELECT id FROM categories WHERE slug='guides'),(SELECT id FROM games WHERE slug=${quote(game)}),${[page.cover,page.title].map(quote).join(',')},${Math.max(1,Math.ceil(text.split(/\s+/).length/220))},${[published,now,page.description,'https://nexrivium.com'+page.path].map(quote).join(',')},0,0,${[language,page.path,'campaign:'+slug,offer,'campaign'].map(quote).join(',')}
 WHERE NOT EXISTS(SELECT 1 FROM articles WHERE route_path=${quote(page.path)} OR (category_id=(SELECT id FROM categories WHERE slug='guides') AND slug=${quote(internalSlug)}));`);
 manifest.push({path:page.path,language,group:'campaign:'+slug,offerId:offer,characters:text.length,sha256:createHash('sha256').update(body).digest('hex')});
}
mkdirSync('audits/nexrivium/affiliate-d1-2026-10-28',{recursive:true});
writeFileSync('audits/nexrivium/affiliate-d1-2026-10-28/import-articles.sql',inserts.join('\n')+'\n');
writeFileSync('audits/nexrivium/affiliate-d1-2026-10-28/content-manifest.json',JSON.stringify({capturedAt:capture.capturedAt,preparedAt:new Date().toISOString(),articles:manifest},null,2));
// Reuse the existing first-party presentation; the snapshot contains no media binaries.
writeFileSync('public/editorial-guides.css',[...new Set(capture.styles||[])].join('\n'));
console.log(`Prepared ${manifest.length} D1 articles; existing rows are not overwritten. No remote writes.`);
