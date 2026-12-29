import test from "node:test";
import assert from "node:assert/strict";
import { happensToday, getTodaySchedule } from "../lib/schedule.ts";

const openMat = {uid:"sunday-open-mat",summary:"Sunday Open Mat",dtstart:"20261213T080000",dtend:"20261213T090000",rrule:"FREQ=WEEKLY",exdates:[]};
test("Google weekly event without BYDAY inherits DTSTART Sunday",()=>{
  assert.ok(happensToday(openMat,"2027-01-03","SU"));
  assert.equal(happensToday(openMat,"2027-01-04","MO"),false);
  assert.equal(happensToday(openMat,"2026-12-06","SU"),false);
});
test("weekly interval, count, explicit days and exclusions are honored",()=>{
 const e={...openMat,rrule:"FREQ=WEEKLY;INTERVAL=2;BYDAY=SU;COUNT=3",exdates:["20261227T080000"]};
 assert.equal(happensToday(e,"2026-12-20","SU"),false);
 assert.equal(happensToday(e,"2026-12-27","SU"),false);
 assert.ok(happensToday(e,"2027-01-10","SU"));
 assert.equal(happensToday(e,"2027-01-24","SU"),false);
 assert.equal(happensToday({...e,status:"CANCELLED"},"2027-01-10","SU"),false);
});
test("weekly occurrence overridden and UNTIL respected",()=>{
 const e={...openMat,rrule:"FREQ=WEEKLY;UNTIL=20261227T190000Z"};
 assert.equal(happensToday(e,"2026-12-27","SU",new Set(["sunday-open-mat|2026-12-27"])),false);
 assert.equal(happensToday(e,"2027-01-03","SU"),false);
});
test("same real Sunday pattern appears in today's open mat list",async()=>{
 const old=globalThis.fetch;
 globalThis.fetch=async(url)=>new Response("BEGIN:VCALENDAR\r\n"+(String(url).includes("db1b7ab9064")?"BEGIN:VEVENT\r\nUID:sunday-open-mat\r\nSUMMARY:Sunday Open Mat\r\nDTSTART;TZID=America/Los_Angeles:20261213T080000\r\nDTEND;TZID=America/Los_Angeles:20261213T090000\r\nRRULE:FREQ=WEEKLY\r\nEND:VEVENT\r\n":"")+"END:VCALENDAR");
 try{
  let s=await getTodaySchedule(new Date("2027-01-03T15:00:00Z"));
  assert.equal(s.feedStatus,"complete");
  assert.deepEqual(s.items.map(x=>[x.title,x.startLabel]),[["Sunday Open Mat","8 AM"]]);
 }finally{globalThis.fetch=old}
});
