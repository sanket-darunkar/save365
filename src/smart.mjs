import {START,END,GOAL,getStats,validDate} from './model.mjs';

const DAY_MS=86400000;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const dayStamp=date=>Date.parse(date+'T00:00:00Z');
const quantile=(sorted,p)=>sorted[Math.round((sorted.length-1)*p)];
const nearest=(available,target)=>available.reduce((best,n)=>Math.abs(n-target)<Math.abs(best-target)?n:best,available[0]);
export function normalizedPayday(value){
 if(value===''||value==null)return null;
 const n=Number(value);
 return Number.isInteger(n)&&n>=1&&n<=31?n:null;
}
export function normalizedBudget(value){
 if(value===''||value==null)return null;
 const n=Number(value);
 return Number.isFinite(n)?clamp(Math.floor(n),0,365):0;
}
function paydayStamp(year,month,payday){
 const end=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 return Date.UTC(year,month,Math.min(payday,end));
}
function cashflowPhase(date,payday){
 const d=new Date(dayStamp(date)), day=d.getUTCDate(), month=d.getUTCMonth(), year=d.getUTCFullYear();
 const lastDay=new Date(Date.UTC(year,month+1,0)).getUTCDate(),p=normalizedPayday(payday);
 if(p!==null){
  const dates=[-1,0,1].map(offset=>paydayStamp(year,month+offset,p)).sort((a,b)=>a-b);
  const prev=dates.filter(x=>x<=d.valueOf()).at(-1),next=dates.find(x=>x>d.valueOf());
  if((d.valueOf()-prev)/DAY_MS<=3)return {id:'payday',label:'Payday window',reason:'Use a higher unused number if you have more room just after payday.'};
  if((next-d.valueOf())/DAY_MS<=5)return {id:'light',label:'Before payday',reason:'A smaller unused amount may be easier in the days before payday.'};
  return {id:'steady',label:'Between paydays',reason:'A balanced pick keeps the remaining amounts manageable.'};
 }
 if(lastDay-day<5)return {id:'light',label:'Late in the month',reason:'A lighter pick leaves more flexibility near month-end. Set your payday for a better suggestion.'};
 return {id:'steady',label:'Balanced pick',reason:'Choose close to the remaining average, with the calendar pace in mind.'};
}
/**
 * The tracker recommends a whole, unused challenge amount, never an investment.
 * A budget is a hard ceiling, not a target. A payday is optional and only affects
 * prioritization. Future-dated records and past omissions are not double-counted.
 */
export function smartSuggestion(records,today,{payday=null,budget=null}={}){
 const stats=getStats(records),cap=normalizedBudget(budget);
 const date=today<START?START:today;
 if(date>END||!validDate(date))return {status:'ended',recommended:null,alternatives:[],availableCount:stats.available.length};
 const phase=cashflowPhase(date,payday),dayNumber=Math.round((dayStamp(date)-dayStamp(START))/DAY_MS)+1;
 const daysLeft=366-dayNumber,previousRecords=records.filter(r=>r.date<date);
 const missedDays=Math.max(0,dayNumber-1-previousRecords.length);
 const savedToday=records.find(r=>r.date===date);
 const calendarSlots=Math.max(1,daysLeft-records.filter(r=>r.date>=date).length);
 const remainingAvg=stats.avg,calendarAverage=stats.remaining/calendarSlots;
 const base={date,dayNumber,daysLeft,missedDays,phase,remainingAvg,calendarAverage,availableCount:stats.available.length,budget:cap};
 if(!stats.available.length)return {...base,status:'complete',recommended:null,alternatives:[]};
 if(savedToday)return {...base,status:'saved',savedToday:savedToday.amount,recommended:null,alternatives:[]};
 const eligible=stats.available.filter(x=>cap===null||x<=cap);
 if(!eligible.length)return {...base,status:'unaffordable',recommended:null,alternatives:[],lowestAvailable:stats.available[0]};
 // Steady days aim near the remaining mean, with a light adjustment for
 // remaining calendar opportunities. A missed day never requires overspending.
 const balanced=remainingAvg+clamp(.25*(calendarAverage-remainingAvg),-30,30);
 let target=cap===null?balanced:Math.min(balanced,quantile(eligible,.75));
 if(phase.id==='payday')target=Math.max(Math.min(balanced,quantile(eligible,.9)),quantile(eligible,.82));
 if(phase.id==='light')target=Math.min(balanced,quantile(eligible,.25));
 const recommended=nearest(eligible,target);
 const alternatives=[];
 const add=(label,n)=>{if(n!==recommended&&!alternatives.some(x=>x.amount===n))alternatives.push({label,amount:n})};
 add('Light',quantile(eligible,.1));
 add('Balanced',nearest(eligible,balanced));
 add('Larger',quantile(eligible,.9));
 return {...base,status:'ready',recommended,alternatives,afterAverage:stats.available.length>1?(stats.remaining-recommended)/(stats.available.length-1):0};
}
