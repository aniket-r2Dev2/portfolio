import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const dir=resolve('dist'),mime={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{let path=new URL(req.url,'http://localhost').pathname.replace(/^\/portfolio\//,'');if(!path)path='index.html';const full=resolve(dir,path);if(!full.startsWith(dir+'/'))throw Error('Invalid path');const bytes=await readFile(full);res.setHeader('Content-Type',mime[extname(full)]||'application/octet-stream');res.end(bytes);}catch{res.statusCode=404;res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/portfolio/';
let browser;
try{
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForSelector('html[data-react=ready]');
 assert.equal(await page.locator('main #experience').count(),1);
 assert.ok(await page.getByRole('heading',{name:'Software Engineer',exact:true}).first().isVisible());
 await page.locator('#theme-toggle').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 await page.locator('#theme-toggle').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.locator('[data-filter=desktop]').click();assert.equal(await page.locator('[data-category]:visible').count(),1);
 await page.locator('[data-filter=all]').click();assert.equal(await page.locator('[data-category]:visible').count(),4);
 assert.deepEqual(errors,[]);
 const mobile=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await mobile.goto(url);await mobile.waitForSelector('html[data-react=ready]');await mobile.locator('#menu-toggle').click();assert.equal(await mobile.locator('#menu-toggle').getAttribute('aria-expanded'),'true');await mobile.locator('#site-navigation a[href="#experience"]').click();assert.equal(await mobile.locator('#menu-toggle').getAttribute('aria-expanded'),'false');
 const fallback=await browser.newContext({javaScriptEnabled:false});const plain=await fallback.newPage();await plain.goto(url);assert.ok(await plain.locator('#experience-heading').isVisible());assert.ok(await plain.locator('#projects-heading').isVisible());
 console.log('Desktop, mobile, React controls, reduced motion and static fallback passed.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
