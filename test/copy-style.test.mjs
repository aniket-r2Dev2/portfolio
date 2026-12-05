import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {hasEmDash,normalizeCopy} from '../scripts/copy-style.mjs';
test('every tracked UTF-8 text file follows the no-em-dash rule',async()=>{const paths=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);assert.ok(paths.includes('index.html')&&paths.includes('resume.html'));for(const path of paths){const bytes=await readFile(path);if(bytes.includes(0))continue;let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{continue;}assert.equal(hasEmDash(text),false,path);}});
test('headline and public sharing copy agree',async()=>{const headline='Secure identity. Scalable systems.';const description='Secure identity. Scalable systems. Backend engineering and secure AI integrations.';const html=await readFile('index.html','utf8'),og=await readFile('assets/og.svg','utf8');assert.ok(html.includes('<em>'+headline+'</em>'));assert.ok(html.includes('content="'+description+'"'));assert.ok(og.includes('>'+headline+'</text>'));assert.ok(!html.includes('I build secure systems that scale.'));assert.ok(!og.includes('I build secure systems that scale.'));});
test('ordinary hyphenated words, date ranges and links stay intact',()=>{const text='local-first, 2021 to 2026, https://heyaniket.com/';assert.equal(normalizeCopy(text),text);assert.equal(hasEmDash(text),false);});
