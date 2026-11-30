import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('Cloudflare deployment uses bundled assets and security headers',async()=>{const build=await readFile('scripts/build.mjs','utf8');assert.ok(build.includes('dist/assets/portfolio.js'));assert.ok(build.includes('dist/_headers'));assert.ok(build.includes('dist/404.html'));assert.ok(build.includes('PUBLIC_SITE_URL'));const headers=await readFile('deploy/cloudflare/_headers','utf8');assert.ok(headers.includes('X-Content-Type-Options: nosniff'));assert.ok(headers.includes('X-Frame-Options: DENY'));assert.equal((await readFile('.node-version','utf8')).trim(),'22');});
