import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {prepareProposal,changedContributionFiles} from '../scripts/contribution-proposal.mjs';

const repo=t=>{
 const cwd=mkdtempSync(join(tmpdir(),'portfolio-proposal-'));
 t.after(()=>rmSync(cwd,{recursive:true,force:true}));
 const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']});
 git('init','-q');mkdirSync(join(cwd,'data'));
 for(const p of ['index.html','resume.html','data/contributions.json','README.md'])writeFileSync(join(cwd,p),'before\n');
 git('add','.');git('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-qm','Fixture baseline');
 return {cwd,git,out:join(cwd,'report')};
};
test('unchanged snapshot creates no proposal artifact',t=>{
 const {cwd,out}=repo(t);
 assert.equal(prepareProposal({cwd,output:out}),false);assert.equal(existsSync(out),false);
});
test('changed snapshot creates a base-bound patch that reproduces only approved bytes',t=>{
 const {cwd,git,out}=repo(t);
 const files=['index.html','resume.html','data/contributions.json'];
 for(const p of files)writeFileSync(join(cwd,p),'after '+p+'\n');
 assert.equal(prepareProposal({cwd,output:out}),true);
 assert.equal(readFileSync(join(out,'base-sha.txt'),'utf8').trim(),git('rev-parse','HEAD').trim());
 assert.throws(()=>prepareProposal({cwd,output:out}),/EEXIST/);
 git('restore','--',...files);git('apply','--check',join(out,'changes.patch'));git('apply',join(out,'changes.patch'));
 assert.deepEqual(changedContributionFiles(cwd).sort(),files.sort());
 for(const p of files)assert.equal(readFileSync(join(cwd,p),'utf8'),'after '+p+'\n');
});
test('unexpected tracked changes are rejected instead of publishing a patch',t=>{
 const {cwd,out}=repo(t);writeFileSync(join(cwd,'README.md'),'unrelated\n');
 assert.throws(()=>prepareProposal({cwd,output:out}),/Unexpected tracked changes/);assert.equal(existsSync(out),false);
});
