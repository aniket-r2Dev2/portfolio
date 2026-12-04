import {chromium} from 'playwright';
import axe from 'axe-core';
import {staticServer} from './serve.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const server=staticServer('dist');await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const routes=['/','/projects.html','/resume.html','/404.html'];
const results=[];let browser;
try{
 browser=await chromium.launch();await mkdir('quality-reports',{recursive:true});
 for(const colorScheme of ['light','dark'])for(const width of [390,1440]){
  const context=await browser.newContext({colorScheme,viewport:{width,height:900},reducedMotion:'reduce'});
  const page=await context.newPage();
  for(const route of routes){
   await page.goto(origin+route);await page.addScriptTag({content:axe.source});
   const states=['initial'];if(route==='/')states.push('expanded-experience');
   for(const state of states){
    if(state==='expanded-experience')await page.locator('#experience details').evaluateAll(ds=>ds.forEach(d=>d.open=true));
    const report=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});return {violations:r.violations,incomplete:r.incomplete,passes:r.passes.map(x=>x.id)};});
    results.push({route,colorScheme,width,state,...report});console.log('axe',route,colorScheme,width,state,'violations='+report.violations.length,'manual-review='+report.incomplete.length);
   }
   // Reflow stress test: 200% root text size, not a claim of native browser zoom.
   await page.evaluate(()=>document.documentElement.style.fontSize='200%');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Text resizing '+route+' '+width+' '+colorScheme);
   await page.evaluate(()=>document.documentElement.style.fontSize='');
  }
  await context.close();
 }
 await writeFile('quality-reports/accessibility.json',JSON.stringify(results,null,2));
 const violations=results.flatMap(r=>r.violations.map(v=>({route:r.route,theme:r.colorScheme,width:r.width,state:r.state,id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})));
 if(violations.length)console.error(JSON.stringify(violations,null,2));
 assert.equal(violations.length,0,'Automated accessibility violations');
 console.log('Accessibility audit: '+results.length+' states, zero automated violations. Incomplete checks require human review.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
