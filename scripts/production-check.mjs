import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {hasEmDash} from './copy-style.mjs';
export const origin='https://heyaniket.com';
export const pages=[['/','index.html'],['/projects.html','projects.html'],['/resume.html','resume.html']];
export const assets=['/assets/styles.css','/assets/og.svg','/src/portfolio.js','/src/tenure.js','/assets/projects/paperkit.svg','/assets/projects/voca.svg','/assets/projects/watchvane.svg','/assets/projects/splitlume.svg','/robots.txt','/sitemap.xml'];
export const projects=['https://paperkit.heyaniket.com/','https://voca.heyaniket.com/'];
export async function inspect(url,{fetcher=fetch,expected,status=200,strictOrigin=true,html=false}={}){
 const response=await fetcher(url,{redirect:'follow',cache:'no-store',signal:AbortSignal.timeout(20000),headers:{'Cache-Control':'no-cache'}});
 const actual=new URL(response.url||url),requested=new URL(url);
 if(actual.protocol!=='https:'||(strictOrigin&&actual.origin!==requested.origin))throw Error('Unexpected destination: '+actual.origin);
 if(response.status!==status)throw Error('HTTP '+response.status);
 const body=await response.text();
 if(!body.trim())throw Error('Empty response');
 if(html&&!/^text\/html\b/i.test(response.headers.get('content-type')||''))throw Error('Expected HTML');
 if(expected!==undefined&&body.trim()!==expected.trim())throw Error('Published content differs from checked-out main');
 return {url:actual.href,status:response.status,bytes:Buffer.byteLength(body),hasEmDash:hasEmDash(body)};
}
export async function verify({fetcher=fetch,read=readFile}={}){
 const results=[];
 async function record(url,options,group){try{results.push({group,requested:url,passed:true,...await inspect(url,{fetcher,...options})});}catch(e){results.push({group,requested:url,passed:false,error:String(e.message)});}}
 for(const [path,file] of pages)await record(origin+path,{expected:await read(file,'utf8'),html:true},'portfolio');
 for(const path of assets)await record(origin+path,{expected:await read(path.slice(1),'utf8')},'portfolio');
 await record(origin+'/portfolio-missing-page-verification-2026',{expected:await read('404.html','utf8'),status:404,html:true},'portfolio');
 for(const url of projects)await record(url,{html:true},'project');
 return results;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const results=await verify();await mkdir('quality-reports',{recursive:true});await writeFile('quality-reports/production.json',JSON.stringify(results,null,2));
 for(const r of results)console.log('PRODUCTION '+JSON.stringify(r));
 // Upstream sites are independently managed; report their failures separately.
 if(results.some(r=>r.group==='portfolio'&&(!r.passed||r.hasEmDash)))process.exitCode=1;
}
