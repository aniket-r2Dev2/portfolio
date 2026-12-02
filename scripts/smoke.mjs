import {chromium} from 'playwright';
import {staticServer} from './serve.mjs';
import assert from 'node:assert/strict';
const server=staticServer('dist');await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await chromium.launch();
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url))external.push(r.url());});
 await page.goto(url);await page.waitForSelector('html[data-ready=true]');
 assert.ok(await page.getByRole('heading',{level:1}).isVisible());
 assert.equal(await page.locator('#projects .project').count(),3);
 assert.equal(await page.locator('#opensource .link-row').count(),3);
 assert.match(await page.locator('[data-tenure]').textContent(),/\d+ yr/);
 assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 assert.equal(await page.locator('meta[name=theme-color]').getAttribute('content'),'#f7f7f5');
 assert.equal(await page.getByRole('link',{name:'Visit PaperKit website'}).getAttribute('href'),'https://paperkit.heyaniket.com/');
 assert.equal(await page.getByRole('link',{name:'Visit Voca website'}).getAttribute('href'),'https://voca.heyaniket.com/');
 await page.locator('#theme-toggle').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 assert.equal(await page.locator('meta[name=theme-color]').getAttribute('content'),'#171717');
 await page.reload();await page.waitForSelector('html[data-ready=true]');assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.locator('#theme-toggle').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 const details=page.locator('#experience details').first();
 assert.equal(await details.getAttribute('open'),null);await details.locator('summary').click();assert.notEqual(await details.getAttribute('open'),null);await details.locator('summary').click();assert.equal(await details.getAttribute('open'),null);
 assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://heyaniket.com/');
 assert.equal(await page.locator('script[type=importmap]').count(),0);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 const resume=await context.newPage();await resume.goto(url+'resume.html');assert.ok(await resume.getByRole('heading',{name:'Aniket Anil Kumar'}).isVisible());assert.equal(await resume.locator('#credentials + ul li').count(),11);
 for(const width of [320,390,768]){const mobile=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});await mobile.goto(url);await mobile.waitForSelector('html[data-ready=true]');assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);if(width<=760){await mobile.locator('#menu-toggle').click();assert.equal(await mobile.locator('#menu-toggle').getAttribute('aria-expanded'),'true');await mobile.keyboard.press('Escape');assert.equal(await mobile.locator('#menu-toggle').getAttribute('aria-expanded'),'false');await mobile.locator('#menu-toggle').click();await mobile.locator('#site-navigation a[href="#experience"]').click();assert.equal(await mobile.locator('#menu-toggle').getAttribute('aria-expanded'),'false');}await mobile.close();}
 const fallback=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const plain=await fallback.newPage();await plain.goto(url);assert.ok(await plain.locator('#experience-heading').isVisible());assert.ok(await plain.locator('#projects-heading').isVisible());assert.ok(await plain.locator('#site-navigation a[href="#projects"]').isVisible());await plain.locator('#experience summary').first().click();assert.ok(await plain.locator('#experience .row-detail').first().isVisible());
 for(const asset of ['assets/styles.css','src/portfolio.js','src/tenure.js','404.html','robots.txt','sitemap.xml'])assert.equal((await page.request.get(url+asset)).status(),200,asset);
 console.log('Static desktop/mobile, no-JS navigation, details, theme persistence, local assets, résumé, reduced motion and zero external runtime requests passed.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
