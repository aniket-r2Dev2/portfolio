import {chromium,firefox,webkit} from 'playwright';
import {staticServer} from './serve.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const server=staticServer('dist');await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const routes=['/','/projects.html','/resume.html','/404.html'];
const dimensions=[[320,740],[390,844],[667,375],[844,390],[768,1024],[1440,900]];
const results=[];const reflow=[];
try{
 for(const [engine,type] of Object.entries({chromium,firefox,webkit})){
  const browser=await type.launch();
  try{
   for(const colorScheme of ['light','dark'])for(const [width,height] of dimensions){
    const context=await browser.newContext({viewport:{width,height},colorScheme,reducedMotion:'reduce',javaScriptEnabled:false});
    const page=await context.newPage();
    try{
     for(const path of routes){
      const response=await page.goto(origin+path);assert.equal(response.status(),200);
      try{await page.waitForFunction(()=>[...document.querySelectorAll('img.project-mark')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:10000});}catch{const failed=await page.locator('img.project-mark').evaluateAll(imgs=>imgs.map(i=>({src:i.getAttribute('src'),complete:i.complete,naturalWidth:i.naturalWidth})));throw Error(engine+' '+path+' '+width+' '+colorScheme+' failed project image load: '+JSON.stringify(failed));}
      const marks=await page.locator('img.project-mark').evaluateAll(imgs=>imgs.map(i=>({src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0,width:i.getBoundingClientRect().width,height:i.getBoundingClientRect().height})));
      const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,scheme:getComputedStyle(document.documentElement).colorScheme,nav:[...document.querySelectorAll('.primary-nav a')].map(a=>{const r=a.getBoundingClientRect();return {width:r.width,height:r.height,left:r.left,right:r.right};}),header:getComputedStyle(document.querySelector('.site-header')).position,dash:document.documentElement.textContent.includes(String.fromCodePoint(8212))}));
      assert.equal(state.overflow,false,engine+' '+path+' '+width+' '+colorScheme);assert.equal(state.scheme,colorScheme);assert.equal(state.nav.length,5);assert.ok(state.nav.every(r=>r.height>=44&&r.width>=44&&r.left>=0&&r.right<=width),engine+' '+path+' '+width+' navigation target');if(width<=900||height<=500)assert.equal(state.header,'static',engine+' short/narrow header');assert.ok(marks.every(i=>i.loaded&&i.width===44&&i.height===44),engine+' '+path+' '+width+' '+colorScheme+' project marks: '+JSON.stringify(marks));assert.equal(state.dash,false);
      results.push({engine,path,width,height,colorScheme,passed:true});
      if(width===320||width===390||height<=500){
       await page.evaluate(()=>document.documentElement.style.fontSize='200%');
       const scaled=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,nav:[...document.querySelectorAll('.primary-nav a')].map(a=>{const r=a.getBoundingClientRect();return {width:r.width,height:r.height,left:r.left,right:r.right};})}));
       assert.equal(scaled.overflow,false,engine+' '+path+' '+width+' '+colorScheme+' 200% text reflow');
       assert.ok(scaled.nav.length===5&&scaled.nav.every(r=>r.height>=44&&r.width>=44&&r.left>=0&&r.right<=width),engine+' '+path+' '+width+' scaled navigation targets');
       reflow.push({engine,path,width,height,colorScheme,passed:true});
      }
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
   // Native keyboard and touch/pointer journeys at phone portrait and landscape sizes.
   for(const [width,height] of [[390,844],[667,375],[844,390]]){
    const mobile=await browser.newContext({viewport:{width,height},colorScheme:'dark',reducedMotion:'reduce',javaScriptEnabled:false,hasTouch:engine!=='firefox'});
    try{
     const page=await mobile.newPage();await page.goto(origin+'/');
     await page.locator('.skip-link').focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'main');
     const nav=page.getByRole('navigation',{name:'Primary'});const projects=nav.getByRole('link',{name:'Projects',exact:true});
     await projects.focus();assert.ok(await projects.evaluate(a=>{const r=a.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&getComputedStyle(a).outlineStyle!=='none';}));
     await Promise.all([page.waitForURL(u=>u.pathname==='/projects.html'),page.keyboard.press('Enter')]);
     const resume=page.getByRole('navigation',{name:'Primary'}).getByRole('link',{name:'Résumé',exact:true});
     await Promise.all([page.waitForURL(u=>u.pathname==='/resume.html'),engine==='firefox'?resume.click():resume.tap()]);
     assert.ok(await page.getByRole('heading',{name:'Aniket Anil Kumar',exact:true}).isVisible());
    }finally{await mobile.close();}
   }
   console.log(engine+' passed '+(dimensions.length*routes.length*2)+' responsive route/theme combinations and desktop/mobile keyboard and pointer journeys.');
  }finally{await browser.close();}
 }
 await mkdir('quality-reports',{recursive:true});await writeFile('quality-reports/cross-browser.json',JSON.stringify({responsive:results,textReflow:reflow},null,2));console.log(results.length+' cross-browser combinations and '+reflow.length+' 200% text reflow cases passed.');
}finally{await new Promise(r=>server.close(r));}
