import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const allowed=new Set(['index.html','projects.html','resume.html','404.html','robots.txt','sitemap.xml','assets/styles.css','assets/favicon.svg','assets/og.svg','assets/og.png','assets/projects/paperkit.svg','assets/projects/voca.svg','assets/projects/watchvane.svg','assets/projects/splitlume.svg','src/portfolio.js','src/tenure.js']);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
export function staticServer(root='.'){
 const dir=resolve(root);
 return createServer(async(req,res)=>{try{
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'')||'index.html';
  const file=resolve(dir,path);
  if(!allowed.has(path)||!file.startsWith(dir+sep))throw Error('Not found');
  const bytes=await readFile(file);res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.setHeader('X-Content-Type-Options','nosniff');res.end(bytes);
 }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}});
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname)){staticServer().listen(5173,'127.0.0.1',()=>console.log('http://127.0.0.1:5173/'));}
