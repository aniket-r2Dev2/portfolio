import {test} from 'node:test';
import assert from 'node:assert/strict';
import {formatTenure} from '../src/tenure.js';
test('full-time and Okta tenure at month precision',()=>{const now=new Date(2026,10,30);assert.equal(formatTenure('2021-07',now),'5 yrs 4 mos');assert.equal(formatTenure('2024-12',now),'1 yr 11 mos');});
test('invalid and future dates',()=>{assert.equal(formatTenure('bad'),'Experience');assert.equal(formatTenure('2027-01',new Date(2026,10,30)),'Less than 1 mo');});
