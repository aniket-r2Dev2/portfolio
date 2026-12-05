import {chromium,firefox,webkit} from 'playwright';
import {staticServer} from './serve.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const server=staticServer('dist');await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const routes=['/','/projects.html','/resume.html','/404.html'];
const results=[];
try{
 for(const [engine,type] of Object.entries({chromium,firefox,webkit})){
  const browser=await type.launch();
  try{
   for(const colorScheme of ['light','dark'])for(const width of [320,768,1440]){
    const context=await browser.newContext({viewport:{width,height:900},colorScheme,reducedMotion:'reduce',javaScriptEnabled:false});
    const page=await context.newPage();
    try{
     for(const path of routes){
      const response=await page.goto(origin+path);assert.equal(response.status(),200);
      try{await page.waitForFunction(()=>[...document.querySelectorAll('img.project-mark')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:10000});}catch{const failed=await page.locator('img.project-mark').evaluateAll(imgs=>imgs.map(i=>({src:i.getAttribute('src'),complete:i.complete,naturalWidth:i.naturalWidth})));throw Error(engine+' '+path+' '+width+' '+colorScheme+' failed project image load: '+JSON.stringify(failed));}
      const marks=await page.locator('img.project-mark').evaluateAll(imgs=>imgs.map(i=>({src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0,width:i.getBoundingClientRect().width,height:i.getBoundingClientRect().height})));
      const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,scheme:getComputedStyle(document.documentElement).colorScheme,nav:[...document.querySelectorAll('.primary-nav a')].map(a=>a.getBoundingClientRect().height),dash:document.documentElement.textContent.includes(String.fromCodePoint(8212))}));
      assert.equal(state.overflow,false,engine+' '+path+' '+width+' '+colorScheme);assert.equal(state.scheme,colorScheme);assert.equal(state.nav.length,5);assert.ok(state.nav.every(h=>h>=44));assert.ok(marks.every(i=>i.loaded&&i.width===44&&i.height===44),engine+' '+path+' '+width+' '+colorScheme+' project marks: '+JSON.stringify(marks));assert.equal(state.dash,false);
      results.push({engine,path,width,colorScheme,passed:true});
     }
    }finally{await context.close();}
   }
   const context=await browser.newContext({viewport:{width:1440,height:900},colorScheme:'light',reducedMotion:'reduce'});
   try{
    const page=await context.newPage();await page.goto(origin+'/');
    await page.emulateMedia({colorScheme:'dark'});assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'dark');
    await page.emulateMedia({colorScheme:'light'});assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'light');
    await page.locator('.skip-link').focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'main');
    const summary=page.locator('#experience summary').first();await summary.focus();await page.keyboard.press('Enter');assert.equal(await summary.evaluate(s=>s.parentElement.open),true);await page.keyboard.press('Enter');assert.equal(await summary.evaluate(s=>s.parentElement.open),false);
    const project=page.getByRole('link',{name:'Read Watchvane case study'});await project.focus();await Promise.all([page.waitForURL(u=>u.pathname==='/projects.html'&&u.hash==='#watchvane'),page.keyboard.press('Enter')]);assert.ok(await page.getByRole('heading',{name:'Watchvane',exact:true}).isVisible());
    const resume=page.locator('.primary-nav').getByRole('link',{name:'Résumé',exact:true});await resume.focus();await Promise.all([page.waitForURL(u=>u.pathname==='/resume.html'),page.keyboard.press('Enter')]);await page.waitForSelector('html[data-ready=true]');assert.ok(await page.getByRole('button',{name:'Print / Save PDF'}).isVisible());
    // Exercise focus visibility while the desktop header is sticky.
    await page.locator('main a').last().focus();await page.waitForFunction(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0;});const visible=await page.evaluate(()=>{const e=document.activeElement,r=e.getBoundingClientRect(),header=document.querySelector('.site-header').getBoundingClientRect();return r.bottom>header.bottom&&r.top<innerHeight&&getComputedStyle(e).outlineStyle!=='none';});assert.ok(visible,engine+' focused link is obscured');
    await page.emulateMedia({media:'print',colorScheme:'dark'});assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(255, 255, 255)');assert.equal(await page.locator('.site-header').isVisible(),false);
   }finally{await context.close();}
   console.log(engine+' passed 24 responsive route/theme combinations and keyboard journeys.');
  }finally{await browser.close();}
 }
 await mkdir('quality-reports',{recursive:true});await writeFile('quality-reports/cross-browser.json',JSON.stringify(results,null,2));console.log(results.length+' cross-browser combinations passed.');
}finally{await new Promise(r=>server.close(r));}
