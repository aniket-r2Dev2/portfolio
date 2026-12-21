import {execFileSync} from 'node:child_process';
import {appendFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const files=['index.html','resume.html','data/contributions.json'];
export function changedContributionFiles(cwd){
 const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8'});
 const paths=git('diff','--name-only','-z','HEAD','--').split('\0').filter(Boolean);
 if(paths.some(p=>!files.includes(p)))throw Error('Unexpected tracked changes in refresh');
 return paths;
}

export function prepareProposal({cwd=process.cwd(),output='quality-reports/contribution-proposal'}={}){
 const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8'});
 const paths=changedContributionFiles(cwd);
 if(!paths.length)return false;
 git('diff','--check','HEAD','--');
 const base=git('rev-parse','HEAD').trim();
 if(!/^[a-f0-9]{40}$/.test(base))throw Error('Invalid base revision');
 const patch=git('diff','--binary','--no-renames','--no-ext-diff','--no-textconv','HEAD','--',...files);
 if(!patch)throw Error('Expected a nonempty proposal patch');
 const directory=resolve(cwd,output);
 mkdirSync(directory,{recursive:true});
 writeFileSync(resolve(directory,'base-sha.txt'),base+'\n',{flag:'wx'});
 writeFileSync(resolve(directory,'changes.patch'),patch,{flag:'wx'});
 return true;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const changed=prepareProposal();
 if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'changed='+changed+'\n');
 console.log(changed?'Tested contribution patch prepared for review.':'No contribution changes.');
}
