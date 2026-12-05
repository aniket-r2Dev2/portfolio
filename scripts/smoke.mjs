import {chromium} from 'playwright';
import {staticServer} from './serve.mjs';
import assert from 'node:assert/strict';
const server=staticServer('dist');await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await chromium.launch();
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',colorScheme:'light'});
 const page=await context.newPage(),errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url))external.push(r.url());});
 await page.goto(url);await page.waitForSelector('html[data-ready=true]');
 assert.ok(await page.getByRole('heading',{level:1}).isVisible());
 assert.equal(await page.locator('#projects .project').count(),4);
 assert.equal(await page.locator('#opensource .link-row').count(),3);assert.equal(await page.getByRole('link',{name:'Read Watchvane case study'}).count(),1);assert.equal(await page.getByRole('link',{name:'Read Splitlume case study'}).count(),1);
 assert.match(await page.locator('[data-tenure]').textContent(),/\d+ yr/);
 const scheme=async(p)=>p.evaluate(()=>({scheme:getComputedStyle(document.documentElement).colorScheme,bg:getComputedStyle(document.body).backgroundColor}));
 assert.deepEqual(await scheme(page),{scheme:'light',bg:'rgb(247, 247, 245)'});
 assert.equal(await page.locator('#theme-toggle').count(),0);
 assert.equal(await page.locator('meta[name=theme-color][media="(prefers-color-scheme: light)"]').getAttribute('content'),'#f7f7f5');
 assert.equal(await page.locator('meta[name=theme-color][media="(prefers-color-scheme: dark)"]').getAttribute('content'),'#171717');
 assert.equal(await page.getByRole('link',{name:'Visit PaperKit website'}).getAttribute('href'),'https://paperkit.heyaniket.com/');
 assert.equal(await page.getByRole('link',{name:'Visit Voca website'}).getAttribute('href'),'https://voca.heyaniket.com/');
 // Legacy saved preferences cannot override the OS.
 await page.evaluate(()=>localStorage.setItem('aniket-portfolio-theme','light'));
 await page.emulateMedia({colorScheme:'dark'});
 assert.deepEqual(await scheme(page),{scheme:'dark',bg:'rgb(23, 23, 23)'});
 await page.reload();await page.waitForSelector('html[data-ready=true]');
 assert.deepEqual(await scheme(page),{scheme:'dark',bg:'rgb(23, 23, 23)'});
 await page.emulateMedia({colorScheme:'light'});
 assert.deepEqual(await scheme(page),{scheme:'light',bg:'rgb(247, 247, 245)'});
 const details=page.locator('#experience details').first();
 assert.equal(await details.getAttribute('open'),null);await details.locator('summary').click();assert.notEqual(await details.getAttribute('open'),null);await details.locator('summary').click();assert.equal(await details.getAttribute('open'),null);
 assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://heyaniket.com/');
 assert.equal(await page.locator('script[type=importmap]').count(),0);
 assert.equal(await page.getByRole('link',{name:'Email Aniket at email@heyaniket.com'}).getAttribute('href'),'mailto:email@heyaniket.com');assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 const resume=await context.newPage();await resume.goto(url+'resume.html');assert.ok(await resume.getByRole('heading',{name:'Aniket Anil Kumar'}).isVisible());assert.equal(await resume.locator('#credentials + ul li').count(),11);await resume.emulateMedia({colorScheme:'dark'});assert.equal(await resume.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(23, 23, 23)');await resume.emulateMedia({media:'print'});assert.equal(await resume.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(255, 255, 255)');
 for(const width of [320,390,768,1024,1440]){const mobile=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});await mobile.goto(url);await mobile.waitForSelector('html[data-ready=true]');assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.equal(await mobile.locator('#site-navigation a:visible').count(),5);await mobile.locator('#site-navigation a[href="#experience"]').click();assert.equal(new URL(mobile.url()).hash,'#experience');await mobile.close();}
 const fallback=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},colorScheme:'dark'});const plain=await fallback.newPage();await plain.goto(url);assert.deepEqual(await scheme(plain),{scheme:'dark',bg:'rgb(23, 23, 23)'});await plain.emulateMedia({colorScheme:'light'});assert.deepEqual(await scheme(plain),{scheme:'light',bg:'rgb(247, 247, 245)'});assert.ok(await plain.locator('#experience-heading').isVisible());assert.ok(await plain.locator('#projects-heading').isVisible());assert.ok(await plain.locator('#site-navigation a[href="./projects.html"]').isVisible());await plain.locator('#experience summary').first().click();assert.ok(await plain.locator('#experience .row-detail').first().isVisible());
 const dark404=await fallback.newPage();await dark404.emulateMedia({colorScheme:'dark'});await dark404.goto(url+'404.html');assert.deepEqual(await scheme(dark404),{scheme:'dark',bg:'rgb(23, 23, 23)'});
 const cases=await context.newPage();await cases.goto(url);await cases.getByRole('link',{name:'Read PaperKit case study'}).click();assert.equal(new URL(cases.url()).hash,'#paperkit');assert.equal(await cases.locator('.case-study').count(),4);assert.equal(await cases.locator('link[rel=canonical]').getAttribute('href'),'https://heyaniket.com/projects.html');assert.ok(await cases.getByRole('heading',{name:'PaperKit',exact:true}).isVisible());assert.ok(await cases.getByRole('heading',{name:'Splitlume',exact:true}).isVisible());await cases.emulateMedia({colorScheme:'dark'});assert.deepEqual(await scheme(cases),{scheme:'dark',bg:'rgb(23, 23, 23)'});
 await plain.goto(url+'projects.html#watchvane');assert.ok(await plain.getByRole('heading',{name:'Watchvane',exact:true}).isVisible());assert.equal(await plain.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await plain.getByRole('link',{name:'Back to portfolio'}).click();assert.equal(new URL(plain.url()).hash,'#projects');
 for(const asset of ['assets/styles.css','src/portfolio.js','src/tenure.js','404.html','projects.html','robots.txt','sitemap.xml'])assert.equal((await page.request.get(url+asset)).status(),200,asset);
 console.log('Static desktop/mobile, no-JS navigation, details, system theme switching (including no JS), dark 404 and light résumé printing, local assets, résumé, static case studies, reduced motion and zero external runtime requests passed.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
