import {chromium} from 'playwright';
import {staticServer} from './serve.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const server=staticServer('dist');await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const routes=['/','/projects.html','/resume.html','/404.html'];
const dimensions=[[320,740],[390,844],[768,1024],[1024,768],[1440,900],[844,390]];
let browser;
try{
 browser=await chromium.launch();await mkdir('ux-screenshots',{recursive:true});
 for(const colorScheme of ['light','dark'])for(const [width,height] of dimensions){
  const context=await browser.newContext({viewport:{width,height},colorScheme,reducedMotion:'reduce',javaScriptEnabled:false});
  const page=await context.newPage();
  for(const route of routes){
   const response=await page.goto(origin+route);assert.equal(response.status(),200);
   assert.equal(await page.evaluate(()=>document.documentElement.textContent.includes(String.fromCodePoint(8212))),false,route+' contains a forbidden punctuation mark');
   const info=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,scheme:getComputedStyle(document.documentElement).colorScheme,bg:getComputedStyle(document.body).backgroundColor,nav:[...document.querySelectorAll('.primary-nav a')].map(a=>({height:a.getBoundingClientRect().height,visible:!!a.getClientRects().length})),headings:document.querySelectorAll('h1').length}));
   assert.equal(info.overflow,false,route+' '+width+' '+colorScheme);assert.equal(info.scheme,colorScheme);assert.equal(info.bg,colorScheme==='light'?'rgb(247, 247, 245)':'rgb(23, 23, 23)');assert.equal(info.headings,1);assert.equal(info.nav.length,5);assert.ok(info.nav.every(a=>a.visible&&a.height>=44));
   if(width===390||width===1440)await page.screenshot({path:'ux-screenshots/'+(route==='/'?'home':route.slice(1,-5))+'-'+colorScheme+'-'+width+'.png',fullPage:true,animations:'disabled'});
   // Every local anchor resolves to a published page and, if present, an element.
   const hrefs=await page.locator('a[href]').evaluateAll(as=>as.map(a=>a.href));
   for(const href of new Set(hrefs)){const u=new URL(href);if(u.origin!==origin)continue;assert.ok(routes.includes(u.pathname)||u.pathname==='/index.html',href);}
   const localHashes=await page.locator('a[href]').evaluateAll(as=>as.map(a=>new URL(a.href)).filter(u=>u.origin===location.origin&&u.pathname===location.pathname&&u.hash).map(u=>u.hash.slice(1)));
   for(const id of localHashes)assert.equal(await page.locator('[id="'+id+'"]').count(),1,route+' #'+id);
  }
  await context.close();
 }
 // Check all cross-page fragment links, keyboard-only journeys and live system appearance.
 const context=await browser.newContext({viewport:{width:1440,height:900},colorScheme:'light',reducedMotion:'reduce'});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/');await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.className),'skip-link');await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'main');
 await page.goto(origin+'/');const nav=page.getByRole('navigation',{name:'Primary'});await nav.getByRole('link',{name:'Projects',exact:true}).focus();await Promise.all([page.waitForURL(u=>u.pathname==='/projects.html'),page.keyboard.press('Enter')]);assert.equal(new URL(page.url()).pathname,'/projects.html');await page.getByRole('link',{name:'Watchvane ↓'}).focus();await Promise.all([page.waitForURL(u=>u.hash==='#watchvane'),page.keyboard.press('Enter')]);assert.equal(new URL(page.url()).hash,'#watchvane');await page.locator('.primary-nav a[aria-current=page]').evaluate(a=>a.scrollIntoView());
 await page.locator('.primary-nav').getByRole('link',{name:'Résumé',exact:true}).focus();await Promise.all([page.waitForURL(u=>u.pathname==='/resume.html'),page.keyboard.press('Enter')]);assert.equal(new URL(page.url()).pathname,'/resume.html');await page.waitForSelector('html[data-ready=true]');assert.ok(await page.getByRole('button',{name:'Print / Save PDF'}).isVisible());
 for(const route of routes){await page.goto(origin+route);await page.emulateMedia({colorScheme:'dark'});assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'dark');await page.emulateMedia({colorScheme:'light'});assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'light');}
 const links=new Set();for(const route of routes){await page.goto(origin+route);for(const href of await page.locator('a[href]').evaluateAll(as=>as.map(a=>a.href)))if(new URL(href).origin===origin)links.add(href);}
 for(const href of links){const u=new URL(href);if(!u.hash)continue;await page.goto(href);assert.equal(await page.locator('[id="'+u.hash.slice(1)+'"]').count(),1,href);}
 await page.goto(origin+'/projects.html#streamhub');assert.ok(await page.getByRole('heading',{name:'Watchvane',exact:true}).isVisible());
 await page.goto(origin+'/resume.html');await page.emulateMedia({colorScheme:'dark',media:'print'});assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(255, 255, 255)');assert.equal(await page.locator('.site-header').isVisible(),false);
 assert.deepEqual(errors,[]);await context.close();
 console.log('48 no-JS page/theme/viewport combinations, 16 screenshots, local navigation, keyboard journeys, system appearance and print passed.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
