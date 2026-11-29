import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const html=await readFile('index.html','utf8');
const react=await readFile('src/portfolio.js','utf8');
test('static content and career details remain available without JS',()=>{for(const term of ['Senior Software Engineer','Accenture','Associate Software Engineer','Cognizant','Birbal AI','PaperKit','Voca','Kind words.'])assert.ok(html.includes(term),term);assert.ok(html.includes('.js .reveal{opacity:1;transform:none}'));});
test('anchors resolve and IDs are unique',()=>{const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(id),id);});
test('React entry loads after static content and has safe fallback',()=>{assert.ok(html.indexOf('./src/portfolio.js')>html.indexOf('</main>'));assert.ok(react.includes('createRoot(host)'));assert.ok(react.includes('source.replaceWith(host)'));assert.ok(react.includes('prefers-reduced-motion'));});
test('public API seed contains only intended public fields',async()=>{const data=JSON.parse(await readFile('server/profile.json','utf8'));assert.deepEqual(Object.keys(data).sort(),['focus','headline','links','location','name']);});

test("resume-backed engineering achievements and skills appear publicly",async()=>{for(const term of ["150+ production issues","up to 80%","OpenID Connect","Kubernetes","Azure Developer Associate"])assert.ok(html.includes(term),term);const resume=await readFile("resume.html","utf8");for(const term of ["150+ production issues","up to 80%","Azure Developer Associate"])assert.ok(resume.includes(term),term);assert.ok(!/mailto:|tel:|@hotmail\.com/i.test(resume));});
