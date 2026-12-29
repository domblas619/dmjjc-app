import test from "node:test";
import assert from "node:assert/strict";
import {resolveDay,nextClass,matchesProgram} from "../lib/day-plan";
import type {TodaySchedule,TodayScheduleItem} from "../lib/schedule";
import {calendarFile} from "../lib/calendar-export";
const openMat:TodayScheduleItem={id:"test-open",title:"Open Mat",displayTitle:"Open Mat",calendar:"open-mat",startLabel:"10 AM",endLabel:"11 AM",timeLabel:"10–11 AM",startMinutes:600,endMinutes:660,isRecurring:false};
const regular:TodayScheduleItem={...openMat,id:"test-gi",title:"Adult Gi",displayTitle:"Adult Gi",calendar:"adult-gi",isRecurring:true};
function day(dateKey:string,items=[openMat,regular]):TodaySchedule{return {dateKey,dateLabel:dateKey,sourceUrl:"https://example.com",items,notices:[],hasClosure:false,feedStatus:"complete",closureFeedAvailable:true}}
test("one-off open mat makes a special day and adults can see open mat",()=>{
 const p=resolveDay(day("2026-12-31",[openMat]),[]);
 assert.equal(p.special,true);
 assert.ok(matchesProgram(openMat,"adult-gi"));assert.equal(matchesProgram(openMat,"kids"),false);
});
test("next class advances after today's final session",()=>{
 const a=resolveDay(day("2026-12-31",[openMat]),[]),b=resolveDay(day("2027-01-01",[openMat]),[]);
 assert.equal(nextClass([a,b],"adult-gi",700)?.index,1);
 assert.equal(nextClass([a,b],"kids",700),null);
});
test("date-specific closure suppresses regular and special sessions",()=>{
 const e={slug:"holiday",title:"Holiday",startDate:"2026-12-31",eventType:"Holiday" as const,scheduleImpact:"closed" as const,description:"Closed",location:"Club"};
 const p=resolveDay(day("2026-12-31"),[e]);assert.equal(p.items.length,0);
 const modified=resolveDay(day("2026-12-31"),[{...e,scheduleImpact:"modified"}]);assert.deepEqual(modified.items.map(i=>i.id),["test-open"]);
});
test("calendar export uses local Pacific class time and all-day exclusive end date",()=>{
 const c=calendarFile({id:"open",title:"Open Mat",date:"2026-12-31",startMinutes:600,endMinutes:660});
 assert.match(c,/DTSTART:20261231T180000Z/);
 const e=calendarFile({id:"holiday",title:"Holiday",date:"2026-12-31",endDate:"2027-01-01"});
 assert.match(e,/DTEND;VALUE=DATE:20270102/);
});
