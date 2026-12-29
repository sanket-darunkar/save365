export const YEAR=2027, START='2027-01-01', END='2027-12-31', GOAL=365*366/2;
export const AMOUNTS=Array.from({length:365},(_,i)=>i+1);
export const money=n=>'₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:2});
export function validDate(s){if(typeof s!=='string'||!/^2027-\d{2}-\d{2}$/.test(s)||s<START||s>END)return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===s}
export function validAmount(n){return Number.isInteger(n)&&n>=1&&n<=365}
export function validateRecords(records){if(!Array.isArray(records)||records.length>365)throw new Error('Backup must contain a valid list of savings records.');const dates=new Set(),amounts=new Set();return records.map(r=>{if(!r||!validDate(r.date)||!validAmount(r.amount)||dates.has(r.date)||amounts.has(r.amount))throw new Error('Each record must have a unique date in 2027 and a unique whole-rupee amount from 1 to 365.');dates.add(r.date);amounts.add(r.amount);return {date:r.date,amount:r.amount}})}
export function getStats(records){const used=new Set(records.map(r=>r.amount)),available=AMOUNTS.filter(n=>!used.has(n)),total=records.reduce((a,r)=>a+r.amount,0),monthly=Array(12).fill(0);for(const r of records)monthly[Number(r.date.slice(5,7))-1]+=r.amount;return {used,available,total,remaining:GOAL-total,count:records.length,avg:available.length?(GOAL-total)/available.length:0,monthly}}
export function todayIndia(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const find=k=>parts.find(p=>p.type===k)?.value;return [find('year'),find('month'),find('day')].join('-')}
export function defaultDate(today=todayIndia()){return today<START?START:today>END?END:today}
export function dateLabel(date){return new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'))}
