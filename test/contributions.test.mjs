import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {collect,fromPull,renderRows,replaceRows,validateSnapshot,makeApi} from '../scripts/contributions.mjs';
const snapshot=JSON.parse(await readFile('data/contributions.json','utf8'));
const pull=(r,extra={})=>({merged:true,user:{login:'aniket-r2Dev2'},base:{repo:{full_name:r.repo,private:false}},number:r.number,title:r.title,merged_at:r.mergedAt,html_url:'https://github.com/'+r.repo+'/pull/'+r.number,...extra});
const item=r=>({repository_url:'https://api.github.com/repos/'+r.repo,number:r.number,pull_request:{}});
test('snapshot matches both static pages exactly; rendering is idempotent',async()=>{validateSnapshot(snapshot);for(const [path,kind] of [['index.html','home'],['resume.html','resume']]){const html=await readFile(path,'utf8');assert.equal(replaceRows(html,snapshot,kind),html);}});
test('sort exact merge dates, exclude private/self/unmerged/foreign PRs independently of the live snapshot',async()=>{
 const fixture=(repo,number,mergedAt)=>({repo,number,title:'Fixture '+number,mergedAt});
 const older=fixture('other/sample',10,'2026-01-01T00:00:00Z');
 const tiedA=fixture('alpha/sample',11,'2026-01-02T00:00:00Z'),tiedB=fixture('beta/sample',12,'2026-01-02T00:00:00Z');
 const newest=fixture('other/sample',13,'2026-01-03T00:00:00Z');
 const invalid=[fixture('other/sample',20,'2026-01-04T00:00:00Z'),fixture('other/sample',21,'2026-01-04T00:00:00Z'),fixture('other/sample',22,'2026-01-04T00:00:00Z'),fixture('aniket-r2Dev2/self',23,'2026-01-04T00:00:00Z')];
 const all=[tiedB,older,...invalid,tiedA,newest];
 const api=async path=>{
  if(path.startsWith('/search/'))return {incomplete_results:false,total_count:all.length,items:all.map(item)};
  const r=all.find(x=>path==='/repos/'+x.repo+'/pulls/'+x.number);
  return pull(r,r.number===20?{base:{repo:{full_name:r.repo,private:true}}}:r.number===21?{merged:false}:r.number===22?{user:{login:'someone-else'}}:{});
 };
 assert.deepEqual(await collect(api),[newest,tiedA,tiedB]);
});

test('escape arbitrary upstream titles and reject unsafe URLs',()=>{const rows=snapshot.map(r=>({...r}));rows[0].title='<img src=x onerror="bad">&';const html=renderRows(rows,'home');assert.ok(html.includes('&lt;img'));assert.ok(!html.includes('<img'));assert.throws(()=>fromPull(pull(rows[0],{html_url:'https://example.com/'})));});
test('reject incomplete, rate limited and empty search instead of clearing content',async()=>{await assert.rejects(collect(async()=>({incomplete_results:true,total_count:1,items:[]})));await assert.rejects(collect(async()=>({incomplete_results:false,total_count:0,items:[]})));await assert.rejects(collect(async()=>({incomplete_results:false,total_count:1001,items:[]})));await assert.rejects(makeApi('fixture',async()=>({ok:false,status:403}))('/search/issues?q=test'),/403/);});
test('reject duplicate rows, wrong ordering, malformed markers and non-public authors',()=>{assert.throws(()=>validateSnapshot([snapshot[0],snapshot[0],snapshot[2]]));assert.throws(()=>validateSnapshot([...snapshot].reverse()));assert.throws(()=>replaceRows('<html></html>',snapshot,'home'));assert.equal(fromPull(pull(snapshot[0],{user:{login:'other'}})),null);});

test('imported contribution titles cannot reintroduce em dashes',()=>{const mark=String.fromCodePoint(8212);const row=snapshot[0];for(const separator of [mark,'&md'+'ash;','&#'+8212+';','&#x'+(8212).toString(16)+';']){const p=fromPull(pull(row,{title:'Improve API '+separator+' docs'}));assert.equal(p.title,'Improve API: docs');const rows=[p,...snapshot.slice(1)];assert.ok(renderRows(rows,'home').includes('Improve API: docs'));assert.throws(()=>validateSnapshot([{...row,title:'Bad '+separator+' title'},...snapshot.slice(1)]));}});
