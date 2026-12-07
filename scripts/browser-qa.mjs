import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1','--directory','_site'],{stdio:'ignore'});let browser;
try{
 for(let i=0;i<30;i++){try{if((await fetch('http://127.0.0.1:8765/')).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:950}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});await page.locator('#start').click();
 async function ready(id){await page.waitForFunction(id=>window.studio?.debug?.()?.model===id&&document.querySelector('#status').textContent.startsWith('Live 3D'),id,{timeout:90000});const d=await page.evaluate(()=>window.studio.debug());assert.ok(Math.abs(d.center[0])<.001&&Math.abs(d.center[2])<.001,id+' off center '+JSON.stringify(d));assert.ok(Math.abs(Math.max(d.size[0],d.size[2])-4.7)<.001,id+' incorrect size');assert.ok(d.corners.every(c=>Math.abs(c[0])<.97&&Math.abs(c[1])<.97),id+' cropped '+JSON.stringify(d));console.log('PASS framing',id,JSON.stringify(d))}
 await ready('m4');
 for(const id of ['m2','m3','e30','csl','m5','m4']){
  await page.locator('[data-model='+id+']').click();await ready(id);
  await page.locator('[data-tab=Performance]').click();const before=await page.locator('#quickTotal').textContent();await page.locator('[data-key=stage][data-value="1"]').click();assert.notEqual(await page.locator('#quickTotal').textContent(),before);assert.equal(await page.locator('#quickTotal').textContent(),await page.locator('#buildTotal').textContent());
  await page.locator('[data-tab=Exhaust]').click();await page.locator('[data-key=exhaust][data-value=Sport]').click();assert.ok((await page.locator('#audioNote').textContent()).includes('Sport'));
  await page.locator('[data-tab=Wheels]').click();const tyreTab=page.getByRole('button',{name:'Tyre compound',exact:true});if(await tyreTab.count())await tyreTab.click();const tires=page.locator('[data-key=tire][data-value=Track]');if(await tires.isVisible()&&await tires.isEnabled()){await tires.click();assert.equal(await page.locator('[data-tire]').getAttribute('data-tire'),'Track')}
  await page.locator('[data-view=front]').click();await page.waitForFunction(()=>window.studio.debug().view==='front');
  await page.locator('#reset').click();await ready(id);
 }
 await page.locator('#engine').click();await page.waitForFunction(()=>Number(document.querySelector('#rpmText').textContent.split(' ')[0])>400);await page.locator('#compareAudio').click();assert.equal(await page.locator('#compareAudio').getAttribute('aria-pressed'),'true');await page.locator('#engine').click();
 await page.locator('[data-tab=Plate]').click();await page.locator('#plateCountry').selectOption('TR');await page.locator('#plateText').fill('34 M 240');await page.waitForFunction(()=>window.studio.plateDebug().visible&&window.studio.plateDebug().key==='TR|34 M 240');assert.equal(await page.evaluate(()=>window.studio.plateDebug().count),2);await page.locator('#plateEnabled').uncheck();await page.waitForFunction(()=>!window.studio.plateDebug().visible);await page.locator('#plateEnabled').check();await page.locator('#save').click();assert.ok(await page.evaluate(()=>!!localStorage.getItem('tme-build')));
 assert.equal(await page.locator('a[href^="http"]').count(),0);
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(600);await ready('m4');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2&&document.documentElement.scrollHeight<=innerHeight+2),'mobile page overflow');await page.locator('#modeTune').click();assert.ok(await page.locator('#plateText').isVisible());
 assert.deepEqual(errors,[],'Browser runtime errors');console.log('PASS browser controls, prices, six models, mobile');
}finally{await browser?.close();server.kill()}
