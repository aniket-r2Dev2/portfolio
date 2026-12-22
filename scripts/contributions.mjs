import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {hasEmDash,normalizeCopy} from './copy-style.mjs';

const author='aniket-r2dev2',start='<!-- contributions:start -->',end='<!-- contributions:end -->';
const repoPattern=/^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/;
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s.replace('Z','.000Z');
const label=r=>({'thomascrouzet/icloud-mcp':'iCloud MCP','ashlesh-t/cognirepo':'CogniRepo','grafana/mcp-grafana':'Grafana MCP','apache/iggy':'Apache Iggy','hemang1404/argus':'Argus','irahardianto/pi-mcp-extension':'pi-mcp-extension'}[r.toLowerCase()]||r);
const link=r=>'https://github.com/'+r.repo+'/pull/'+r.number;
export function validateSnapshot(rows){
 if(!Array.isArray(rows)||rows.length!==3)throw Error('Expected three verified public contributions');
 const seen=new Set();
 for(const r of rows){
  if(!r||typeof r.repo!=='string'||!repoPattern.test(r.repo)||r.repo.split('/')[0].toLowerCase()===author||!Number.isSafeInteger(r.number)||r.number<1||typeof r.title!=='string'||!r.title.trim()||hasEmDash(r.title)||r.title.length>500||/[\u0000-\u001f\u007f]/.test(r.title)||!validDate(r.mergedAt))throw Error('Invalid contribution');
  const key=link(r).toLowerCase();if(seen.has(key))throw Error('Duplicate contribution');seen.add(key);
 }
 for(let i=1;i<rows.length;i++)if(compare(rows[i-1],rows[i])>0)throw Error('Contributions are not sorted');
 return rows;
}
function compare(a,b){return b.mergedAt.localeCompare(a.mergedAt)||link(a).toLowerCase().localeCompare(link(b).toLowerCase());}
export function fromPull(p){
 if(!p||p.merged!==true||p.user?.login?.toLowerCase()!==author||p.base?.repo?.private!==false)return null;
 const repo=p.base.repo.full_name;if(typeof repo!=='string'||!repoPattern.test(repo)||repo.split('/')[0].toLowerCase()===author)return null;
 const r={repo,number:p.number,title:typeof p.title==='string'?normalizeCopy(p.title):p.title,mergedAt:p.merged_at};
 if(p.html_url?.toLowerCase()!==link(r).toLowerCase())throw Error('Unexpected PR URL');
 return r;
}
export function renderRows(rows,kind){
 validateSnapshot(rows);
 if(kind==='resume')return rows.map(r=>'<a href="'+escape(link(r))+'">'+escape(label(r.repo))+' #'+r.number+'</a>').join(' · ');
 if(kind!=='home')throw Error('Unknown page');
 return '\n'+rows.map(r=>'      <a class="link-row" href="'+escape(link(r))+'"><span class="row-main"><strong>'+escape(label(r.repo))+'</strong><span>'+escape(r.title)+'</span></span><span class="row-date">#'+r.number+' · Merged ↗</span></a>').join('\n')+'\n      ';
}
export function replaceRows(html,rows,kind){
 const a=html.indexOf(start),b=html.indexOf(end);
 if(a<0||b<a||html.indexOf(start,a+start.length)!==-1||html.indexOf(end,b+end.length)!==-1)throw Error('Invalid contribution markers');
 return html.slice(0,a+start.length)+renderRows(rows,kind)+html.slice(b);
}
export async function collect(api){
 // Search all matching public PRs within the API's documented search-result cap.
 const q='is:pr is:merged is:public author:'+author+' -user:'+author;
 const candidates=new Map();
 let expected;
 for(let page=1;page<=10;page++){
  const result=await api('/search/issues?'+new URLSearchParams({q,per_page:'100',page:String(page),sort:'updated',order:'desc'}));
  if(result.incomplete_results!==false||!Number.isInteger(result.total_count)||result.total_count>1000||!Array.isArray(result.items))throw Error('Incomplete or oversized GitHub search');
  if(expected===undefined)expected=result.total_count;else if(expected!==result.total_count)throw Error('Search changed during pagination');
  for(const item of result.items){
   const match=/^https:\/\/api\.github\.com\/repos\/([A-Za-z0-9-]+\/[A-Za-z0-9_.-]+)$/.exec(item.repository_url||'');
   if(!match||!Number.isSafeInteger(item.number)||item.number<1||!item.pull_request)throw Error('Invalid search candidate');
   const path='/repos/'+match[1]+'/pulls/'+item.number;candidates.set(path.toLowerCase(),path);
  }
  if(page*100>=expected)break;
 }
 if(candidates.size!==expected)throw Error('Incomplete or duplicate search candidates');
 const verified=[];
 for(const path of candidates.values()){const p=fromPull(await api(path));if(p)verified.push(p);}
 return validateSnapshot(verified.sort(compare).slice(0,3));
}
export function makeApi(token,fetcher=fetch){
 if(!token)throw Error('GITHUB_TOKEN required for refresh');
 return async path=>{
  if(typeof path!=='string'||!/^\/(search\/issues\?|repos\/[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+\/pulls\/\d+$)/.test(path))throw Error('Unexpected API path');
  const response=await fetcher('https://api.github.com'+path,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},redirect:'error',signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error('GitHub API request failed: '+response.status);
  return response.json();
 };
}
export async function refresh({api,write=true}={}){
 const rows=await collect(api??makeApi(process.env.GITHUB_TOKEN));
 const current=validateSnapshot(JSON.parse(await readFile('data/contributions.json','utf8')));
 // Refuse to replace the snapshot with older search results or remove an existing
 // latest record unless it was displaced by a newer verified contribution.
 if(rows.some((r,i)=>compare(r,current[i])>0))throw Error('GitHub returned a stale snapshot');
 const pages=await Promise.all([['index.html','home'],['resume.html','resume']].map(async([path,kind])=>({path,content:replaceRows(await readFile(path,'utf8'),rows,kind)})));
 if(write){for(const p of pages)await writeFile(p.path,p.content);await writeFile('data/contributions.json',JSON.stringify(rows,null,2)+'\n');}
 return rows;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const rows=await refresh({write:!process.argv.includes('--verify-live')});console.log('Verified '+rows.length+' public merged upstream contributions.');
}
