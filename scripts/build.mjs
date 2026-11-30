import {build} from 'esbuild';
import {readFile,mkdir,writeFile,cp,rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist/assets',{recursive:true});
await cp('assets','dist/assets',{recursive:true});
await build({entryPoints:['src/portfolio.js'],bundle:true,minify:true,format:'esm',target:['es2022'],outfile:'dist/assets/portfolio.js',define:{'process.env.NODE_ENV':'"production"'}});
const source=await readFile('index.html','utf8');
let html=source.replace(/<script type="importmap">[\s\S]*?<\/script>\s*/,'').replace('./src/portfolio.js','./assets/portfolio.js');
// Preserve the existing GitHub Pages canonical URL until the new production hostname is verified.
const configured=process.env.PUBLIC_SITE_URL;
if(configured){
 const url=new URL(configured);
 if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/'||!(/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.pages\.dev$/.test(url.hostname)||url.hostname==='heyaniket.is-a.dev')||url.port)throw new Error('PUBLIC_SITE_URL must be an approved HTTPS production origin with a trailing slash');
 const site=url.href;
 html=html.replace(/<meta content="[^"]+" property="og:url"\/>/, '<meta content="'+site+'" property="og:url"/>')
 .replace(/<meta content="assets\/og.svg" property="og:image"\/>/, '<meta content="'+site+'assets/og.svg" property="og:image"/>');
}
await writeFile('dist/index.html',html);
await cp('deploy/cloudflare/_headers','dist/_headers');
await cp('deploy/cloudflare/404.html','dist/404.html');
await cp('resume.html','dist/resume.html');
await writeFile('dist/.nojekyll','');
console.log('Built self-contained static React portfolio.');
