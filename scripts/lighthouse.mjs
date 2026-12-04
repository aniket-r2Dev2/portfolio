import {chromium} from 'playwright';
import {staticServer} from './serve.mjs';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const server=staticServer('dist');await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const reports=[];const categories=['performance','accessibility','best-practices','seo'];
try{
 await mkdir('quality-reports',{recursive:true});
 // Separate process, asynchronous so the local HTTP server can continue serving.
 for(const [name,path] of [['home','/'],['projects','/projects.html'],['resume','/resume.html']])for(const mode of ['mobile','desktop']){
  const output='quality-reports/lighthouse-'+name+'-'+mode+'.json';
  const args=['node_modules/lighthouse/cli/index.js',origin+path,'--quiet','--output=json','--output-path='+output,'--only-categories='+categories.join(','),'--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage',...(mode==='desktop'?['--preset=desktop']:[])];
  const {spawn}=await import('node:child_process');
  await new Promise((resolve,reject)=>{const p=spawn(process.execPath,args,{stdio:'inherit',env:{...process.env,CHROME_PATH:chromium.executablePath()}});p.on('error',reject);p.on('exit',code=>code===0?resolve():reject(Error('Lighthouse exited '+code)));});
  const r=JSON.parse(await readFile(output,'utf8'));assert.ok(!r.runtimeError,JSON.stringify(r.runtimeError));
  const scores=Object.fromEntries(categories.map(c=>[c,Math.round(r.categories[c].score*100)]));
  const metrics=Object.fromEntries(['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift'].map(k=>[k,r.audits[k]?.numericValue]));
  reports.push({name,mode,scores,metrics,version:r.lighthouseVersion,settings:r.configSettings});
  console.log('LIGHTHOUSE '+JSON.stringify({name,mode,scores,metrics}));
 }
 await writeFile('quality-reports/lighthouse-summary.json',JSON.stringify(reports,null,2));
 // Lab regression floor; roadmap target is 95+ across all categories.
 for(const r of reports){for(const c of categories)assert.ok(r.scores[c]>=(c==='performance'?90:95),r.name+' '+r.mode+' '+c+' '+r.scores[c]);}
 console.log('Lighthouse quality gates passed.');
}finally{await new Promise(r=>server.close(r));}
