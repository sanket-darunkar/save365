import assert from 'node:assert/strict';
import test from 'node:test';
import { GOAL, AMOUNTS, getStats, validateRecords, defaultDate, validDate } from './model.mjs';
test('all amounts total 66,795',()=>assert.equal(AMOUNTS.reduce((a,b)=>a+b,0),GOAL));
test('flexible selection supports any order and calculates month by date',()=>{
 const records=validateRecords([{amount:365,date:'2027-01-01'},{amount:1,date:'2027-02-02'}]);
 const stats=getStats(records);assert.equal(stats.total,366);assert.equal(stats.remaining,66429);assert.equal(stats.monthly[0],365);assert.equal(stats.monthly[1],1);assert.equal(stats.available.length,363);
});
test('duplicate date and duplicate amount are rejected',()=>{
 assert.throws(()=>validateRecords([{amount:365,date:'2027-01-01'},{amount:365,date:'2027-01-02'}]));
 assert.throws(()=>validateRecords([{amount:1,date:'2027-01-01'},{amount:2,date:'2027-01-01'}]));
});
test('invalid dates and amounts are rejected',()=>{assert.equal(validDate('2027-02-29'),false);assert.throws(()=>validateRecords([{amount:366,date:'2027-01-01'}]));assert.throws(()=>validateRecords([{amount:1,date:'2028-01-01'}]));});
test('first and last date clamped to challenge',()=>{assert.equal(defaultDate('2026-12-29'),'2027-01-01');assert.equal(defaultDate('2028-01-01'),'2027-12-31')});
test('all 365 savings complete the goal',()=>{const r=AMOUNTS.map((amount,i)=>({amount,date:new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10)}));assert.equal(getStats(validateRecords(r)).total,GOAL);assert.equal(getStats(r).remaining,0);assert.equal(getStats(r).available.length,0)});
