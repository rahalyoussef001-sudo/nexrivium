import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import ts from 'typescript';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {chromium}=require('C:/Users/HP/AppData/Local/OpenAI/Codex/runtimes/cua_node/9c26d707817e90a7/bin/node_modules/playwright');
const source=readFileSync('src/components/VideoHero.astro','utf8');
const script=ts.transpileModule(source.match(/<script>([\s\S]*?)<\/script>/)[1],{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
const fixture=`<section data-video-hero style="--hero-carousel-ms:7000">${[0,1,2].map((i)=>`<div data-hero-slide ${i?'hidden':''}><video data-video-src="https://example.com/${i}.mp4" preload="none"></video></div>`).join('')}<button data-hero-pause aria-pressed="false">Pause</button>${[0,1,2].map(i=>`<button data-hero-dot aria-pressed="${!i}">${i}</button>`).join('')}</section>`;
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,chromiumSandbox:true});
try{for(const [width,reducedMotion] of [[375,'no-preference'],[1440,'no-preference'],[1440,'reduce']]){
 const context=await browser.newContext({viewport:{width,height:900},reducedMotion});const page=await context.newPage();await page.route('https://example.com/**',r=>r.abort());
 await page.setContent(fixture);await page.evaluate(()=>{HTMLMediaElement.prototype.play=function(){this.dataset.played='true';return Promise.resolve();};HTMLMediaElement.prototype.pause=function(){this.dataset.paused='true';};});await page.addScriptTag({content:script});
 const initial=await page.locator('video').first().getAttribute('src');assert.equal(!!initial,width>=768&&reducedMotion!=='reduce');
 await page.evaluate(()=>dispatchEvent(new Event('visibilitychange')));assert.equal(await page.locator('video').first().getAttribute('src'),initial);
 await page.evaluate(()=>window.dispatchEvent(new Event('scroll')));assert.equal(!!await page.locator('video').first().getAttribute('src'),reducedMotion!=='reduce');
 if(reducedMotion!=='reduce'){
  await page.locator('[data-hero-pause]').click();assert.equal(await page.locator('[data-hero-pause]').getAttribute('aria-pressed'),'true');
  await page.locator('[data-hero-pause]').click();assert.equal(await page.locator('[data-hero-pause]').getAttribute('aria-pressed'),'false');
 }
 await page.locator('[data-hero-dot]').nth(1).click();assert.equal(await page.locator('[data-hero-slide]').nth(1).isVisible(),true);assert.ok((await page.locator('video').nth(1).getAttribute('src')).endsWith('/1.mp4'));
 console.log('PASS hero:',width,reducedMotion);await context.close();
}}finally{await browser.close();}
