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


import {smartSuggestion} from './smart.mjs';
test('smart suggestions recommend only unused amounts and stay below budget',()=>{
 const records=validateRecords([{amount:365,date:'2027-01-01'},{amount:20,date:'2027-01-02'}]);
 const s=smartSuggestion(records,'2027-01-03',{budget:20,payday:1});
 assert.equal(s.status,'ready');assert.ok(s.recommended<=20);assert.notEqual(s.recommended,20);
 assert.ok(s.alternatives.every(a=>a.amount<=20&&a.amount!==20));
});
test('payday favors larger unused numbers, pre-payday favors lower ones',()=>{
 const p=smartSuggestion([],'2027-02-01',{payday:1});
 const q=smartSuggestion([],'2027-01-28',{payday:1});
 assert.equal(p.phase.id,'payday');assert.equal(q.phase.id,'light');assert.ok(p.recommended>q.recommended);
});
test('payday 31 is correctly clamped in shorter months',()=>{
 assert.equal(smartSuggestion([],'2027-02-28',{payday:31}).phase.id,'payday');
});
test('no affordable number returns no recommendation',()=>{
 const r=validateRecords([{amount:1,date:'2027-01-01'},{amount:2,date:'2027-01-02'}]);
 assert.equal(smartSuggestion(r,'2027-01-03',{budget:2}).status,'unaffordable');
 assert.equal(smartSuggestion(r,'2027-01-03',{budget:0}).recommended,null);
});
test('today already saved has no duplicate suggestion',()=>{
 const r=validateRecords([{amount:365,date:'2027-01-01'}]);
 const s=smartSuggestion(r,'2027-01-01',{payday:1});
 assert.equal(s.status,'saved');assert.equal(s.savedToday,365);assert.equal(s.recommended,null)
});
test('smart date logic handles challenge boundaries and omissions',()=>{
 const r=validateRecords([{amount:365,date:'2027-01-01'}]);
 assert.equal(smartSuggestion([],'2026-12-29').date,'2027-01-01');
 assert.equal(smartSuggestion(r,'2027-01-05').missedDays,3);
 assert.equal(smartSuggestion(r,'2028-01-01').status,'ended');
});
test('smart recommendation works for final available number',()=>{
 const r=AMOUNTS.slice(0,364).map((amount,i)=>({amount,date:new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10)}));
 const s=smartSuggestion(r,'2027-12-31',{budget:365});assert.equal(s.recommended,365);assert.equal(s.afterAverage,0);
});
test('suggestions stay within the limit across calendar phases and irregular histories',()=>{
 const history=[{amount:1,date:'2027-01-01'},{amount:365,date:'2027-01-02'},{amount:100,date:'2027-01-07'}];
 for(const day of ['2027-01-03','2027-02-28','2027-08-08','2027-12-31']){
  for(const payday of ['',1,15,28,31])for(const budget of [0,1,2,50,100,365,null]){
   const s=smartSuggestion(history,day,{payday,budget});
   if(s.recommended!==null){
    assert.ok(!history.some(r=>r.amount===s.recommended));
    assert.ok(s.recommended>=1&&s.recommended<=365);
    if(budget!==null)assert.ok(s.recommended<=budget);
   }
  }
 }
});
test('light recommendation leaves room within a small budget before payday',()=>{
 const s=smartSuggestion([],'2027-02-24',{payday:28,budget:50});
 assert.equal(s.phase.id,'light');assert.ok(s.recommended<=25);
});
