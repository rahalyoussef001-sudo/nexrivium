import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import ts from 'typescript';
import assert from 'node:assert/strict';

const out=path.resolve('scratch/banner-artwork-review-20261111/footer-regression');
await mkdir(out,{recursive:true});
const source=await readFile('src/components/OfferSurface.astro','utf8');
const code=ts.transpileModule(source.match(/<script>([\s\S]*?)<\/script>/)[1],{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
const fixture=`<!doctype html><html><meta charset="utf-8"><body style="margin:0"><main class="reading-column" style="height:4000px"></main><div id="cookieBanner" style="display:none;height:100px"></div><aside class="ui-footer-banner" hidden style="position:fixed;height:88px"><button>Close</button></aside><dialog>Test dialog</dialog><pre id="result"></pre><script>${code}</script><script>
const check=(value,label)=>{if(!value)throw Error(label)};
setTimeout(()=>{
 try{
  const banner=document.querySelector('.ui-footer-banner'),cookie=document.getElementById('cookieBanner'),dialog=document.querySelector('dialog');
  cookie.style.display='block';scrollTo(0,2000);dispatchEvent(new Event('resize'));
  setTimeout(()=>{
   try{check(!banner.hidden,'banner appears after scroll');check(banner.style.bottom.includes('116px'),'cookie clearance');dialog.showModal();
    setTimeout(()=>{try{check(banner.hidden,'dialog hides banner');dialog.close();
     setTimeout(()=>{try{check(!banner.hidden,'dialog close restores banner');banner.querySelector('button').click();check(banner.hidden,'dismissal');document.getElementById('result').textContent='PASS: responsive event loop, cookie clearance, dialog and dismissal';}catch(e){document.getElementById('result').textContent='FAIL: '+e.message;}},50);
    }catch(e){document.getElementById('result').textContent='FAIL: '+e.message;}},50);
   }catch(e){document.getElementById('result').textContent='FAIL: '+e.message;}
  },50);
 }catch(e){document.getElementById('result').textContent='FAIL: '+e.message;}
},100);
</script></body></html>`;
const file=path.join(out,'fixture.html');await writeFile(file,fixture);
const run=spawnSync('C:/Program Files/Google/Chrome/Application/chrome.exe',[
 '--headless=new','--disable-gpu','--no-first-run','--disable-extensions',`--user-data-dir=${path.join(out,'chrome-profile')}`,
 '--allow-file-access-from-files','--virtual-time-budget=1500','--timeout=5000','--dump-dom',pathToFileURL(file).href
],{windowsHide:true,encoding:'utf8',timeout:20000,maxBuffer:2e6});
await writeFile(path.join(out,'result.html'),run.stdout||'');
const result=run.stdout?.match(/<pre id="result">([^<]*)<\/pre>/)?.[1];
assert.ok(result?.startsWith('PASS:'),result||run.error?.message||'Browser timer did not complete');
console.log(result);
