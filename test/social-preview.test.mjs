import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {staticServer} from '../scripts/serve.mjs';

const image='https://heyaniket.com/assets/og.png';
const pages=[['index.html','/'],['projects.html','/projects.html'],['resume.html','/resume.html']];
test('all public share cards use absolute, crawler-readable and consistent PNG metadata',async()=>{
 for(const [file,path] of pages){
  const html=await readFile(file,'utf8'),head=html.split('</head>')[0];
  const meta=(key)=>{const values=[...head.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)">/g)].filter(m=>m[1]===key).map(m=>m[2]);assert.equal(values.length,1,file+': '+key);return values[0];};
  assert.equal(meta('og:url'),'https://heyaniket.com'+path);
  assert.equal(meta('og:image'),image);
  assert.equal(meta('og:image:type'),'image/png');
  assert.equal(meta('og:image:width'),'1200');
  assert.equal(meta('og:image:height'),'630');
  assert.equal(meta('twitter:card'),'summary_large_image');
  for(const key of ['title','description','image','image:alt'])assert.equal(meta('twitter:'+key),meta('og:'+key));
  assert.ok(meta('og:image:alt').includes('Aniket Anil Kumar'));
  assert.ok(!/<meta name="robots" content="[^"]*noindex/.test(head));
 }
 const robots=await readFile('robots.txt','utf8');
 assert.match(robots,/User-agent: \*/i);
 assert.ok(!/^Disallow:\s*\S/m.test(robots));
 assert.match(robots,/Sitemap: https:\/\/heyaniket\.com\/sitemap\.xml/);
 const sitemap=await readFile('sitemap.xml','utf8');
 assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).sort(),pages.map(([,p])=>'https://heyaniket.com'+p).sort());
});
test('share PNG header, dimensions and byte budget match the advertised card',async()=>{
 const bytes=await readFile('assets/og.png');
 assert.deepEqual(bytes.subarray(0,8),Buffer.from([137,80,78,71,13,10,26,10]));
 assert.equal(bytes.toString('ascii',12,16),'IHDR');
 assert.equal(bytes.readUInt32BE(16),1200);
 assert.equal(bytes.readUInt32BE(20),630);
 assert.ok(bytes.length<200000,'Share asset must stay under 200 KB');
});
test('local static server serves the PNG using the expected MIME type',async()=>{
 const server=staticServer('.');await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  const res=await fetch('http://127.0.0.1:'+server.address().port+'/assets/og.png');
  assert.equal(res.status,200);
  assert.equal(res.headers.get('content-type'),'image/png');
  assert.deepEqual(Buffer.from(await res.arrayBuffer()),await readFile('assets/og.png'));
 }finally{await new Promise(r=>server.close(r));}
});
