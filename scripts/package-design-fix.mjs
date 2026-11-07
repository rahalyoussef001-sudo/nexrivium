import {cpSync,existsSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,relative} from 'node:path';
import {createHash} from 'node:crypto';
const release=process.env.DESIGN_RELEASE_PATH || 'scratch/design-fix-release-20261101';
if(existsSync(release))throw Error('Release folder already exists; use a new immutable path');
mkdirSync(release,{recursive:true});
cpSync('dist/server',join(release,'server'),{recursive:true,filter:p=>!['.dev.vars','.wrangler'].some(part=>p.replaceAll('\\','/').split('/').includes(part))});
// Preserve the exact prior published public assets, including standalone LP files.
cpSync('scratch/v3-favicon-effects-20261031/bundle/client',join(release,'client'),{recursive:true,filter:p=>!['.dev.vars','.wrangler','admin-v3.html'].some(part=>p.replaceAll('\\','/').split('/').includes(part))});
const files=root=>readdirSync(root,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(join(root,e.name)):[join(root,e.name)]);
for(const file of files('dist/client')){
 const rel=relative('dist/client',file);
 // Only generated framework assets; never copy unrelated dirty public files.
 if(!existsSync(join('public',rel))&&!rel.endsWith('.dev.vars')&&rel!=='.assetsignore'){
  mkdirSync(join(release,'client',rel,'..'),{recursive:true});cpSync(file,join(release,'client',rel));
 }
}
writeFileSync(join(release,'client','.assetsignore'),'wrangler.json\n.dev.vars\nadmin-v3.html\n');
const manifest=Object.fromEntries(files(release).map(p=>[relative(release,p).replaceAll('\\','/'),createHash('sha256').update(readFileSync(p)).digest('hex')]));
const auditDirectory=process.env.RELEASE_AUDIT_DIR || 'audits/nexrivium/design-fix-2026-11-01';
mkdirSync(auditDirectory,{recursive:true});
writeFileSync(join(auditDirectory,'release-sha256.json'),JSON.stringify(manifest,null,2));
if(Object.keys(manifest).some(p=>p.includes('.dev.vars')||p.includes('admin-v3.html')))throw Error('Unpublished file in release');
console.log(JSON.stringify({release,files:Object.keys(manifest).length,worker:'nexrivium',lpAssets:'preserved from prior published bundle',secretsExcluded:true}));
