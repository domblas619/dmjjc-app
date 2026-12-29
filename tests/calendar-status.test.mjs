import test from "node:test";
import assert from "node:assert/strict";
import {classImpactForDate,calendarStatusForDate,calendarImpactLabel} from "../lib/calendar-status.ts";
const holiday={title:"Christmas week",eventType:"Holiday",startDate:"2026-12-24",endDate:"2026-12-25",description:"Schedule varies"};
test("a holiday does not imply a full closure",()=>{assert.equal(classImpactForDate(holiday,"2026-12-24"),"modified");assert.equal(calendarStatusForDate([holiday],"2026-12-24","now").statusType,"Modified Schedule");});
test("one entry supports different dates",()=>{const e={...holiday,scheduleImpact:"closed",dayOverrides:[{date:"2026-12-24",impact:"modified",message:"Adult open mat 10 AM; no kids classes"}]};assert.equal(calendarStatusForDate([e],"2026-12-24","now").message,"Adult open mat 10 AM; no kids classes");assert.equal(calendarStatusForDate([e],"2026-12-25","now").statusType,"Closed");assert.equal(calendarImpactLabel(e),"Schedule varies by date");assert.equal(calendarStatusForDate([e],"2026-12-26","now"),null);});
test("holiday or event with regular classes creates no status override",()=>{assert.equal(calendarStatusForDate([{...holiday,scheduleImpact:"regular"}],"2026-12-25","now"),null);});
test("explicit closure wins over another overlapping modified notice",()=>{assert.equal(calendarStatusForDate([holiday,{...holiday,title:"Closure",scheduleImpact:"closed"}],"2026-12-24","now").title,"Closure");});
test("new entries send alerts and reminders only with explicit choices; legacy rules are preserved",async()=>{
 const {calendarPublishAlert,calendarRemindersEnabled}=await import("../lib/calendar-status.ts");
 assert.equal(calendarPublishAlert({eventType:"Holiday",scheduleImpact:"regular",sendPushAlert:false}),false);
 assert.equal(calendarPublishAlert({eventType:"Holiday",scheduleImpact:"closed",sendPushAlert:true}),true);
 assert.equal(calendarPublishAlert({eventType:"Holiday",sendPushAlert:false}),true);
 assert.equal(calendarRemindersEnabled({scheduleImpact:"regular",sendReminders:false}),false);
 assert.equal(calendarRemindersEnabled({scheduleImpact:"modified",sendReminders:true}),true);
 assert.equal(calendarRemindersEnabled({}),true);
});
test("upcoming dates use Del Mar local date even after UTC midnight",async()=>{
 const {getUpcomingEvents,pacificDateKey}=await import("../lib/content-filters.ts");
 const evening=new Date("2026-12-29T06:00:00Z");
 assert.equal(pacificDateKey(evening),"2026-12-28");
 const events=[{...holiday,startDate:"2026-12-28",endDate:"2026-12-28"},{...holiday,startDate:"2026-12-27",endDate:"2026-12-27"}];
 assert.equal(getUpcomingEvents(events,evening).length,1);
});
test("scheduled calendar entries are hidden and do not notify until release",async()=>{
 const {isCalendarPublished,isScheduledCalendarAlertDue}=await import("../lib/calendar-status.ts");
 const e={publishAt:"2026-12-30T17:00:00Z",startDate:"2026-12-31",endDate:"2027-01-01",sendPushAlert:true};
 const before=new Date("2026-12-30T16:59:00Z"),after=new Date("2026-12-30T17:01:00Z");
 assert.equal(isCalendarPublished(e,before),false);
 assert.equal(isScheduledCalendarAlertDue(e,before),false);
 assert.ok(isCalendarPublished(e,after));
 assert.ok(isScheduledCalendarAlertDue(e,after));
 assert.equal(isScheduledCalendarAlertDue({...e,sendPushAlert:false},after),false);
 assert.ok(isCalendarPublished({},before));
 assert.equal(isScheduledCalendarAlertDue(e,new Date("2027-01-02T18:00:00Z")),false);
});
test("holiday with regular classes is general; modified dates are urgent",async()=>{
 const {calendarAlertCategory}=await import("../lib/calendar-status.ts");
 assert.equal(calendarAlertCategory({eventType:"Holiday",scheduleImpact:"regular"}),"general");
 assert.equal(calendarAlertCategory({eventType:"In-House Event",scheduleImpact:"regular",dayOverrides:[{impact:"modified"}]}),"urgent");
 assert.equal(calendarAlertCategory({eventType:"Closure"}),"urgent");
});
