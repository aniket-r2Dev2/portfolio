import {mkdir,cp,rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
for(const path of ['index.html','projects.html','resume.html','404.html','assets','src','CNAME','.nojekyll','robots.txt','sitemap.xml'])await cp(path,'dist/'+path,{recursive:true});
await rm('dist/assets/projects/SOURCES.md',{force:true});
console.log('Prepared static portfolio — no compilation or runtime dependencies.');
