import {calendarStatusForDate} from "@/lib/calendar-status";
import type {AcademyEvent,SiteStatus} from "@/lib/types";
import type {ScheduleCalendarKey,TodaySchedule,TodayScheduleItem} from "@/lib/schedule";

export type Program="all"|ScheduleCalendarKey;
export const programs: {value:Program;label:string}[]=[
  {value:"all",label:"Everyone"},{value:"adult-gi",label:"Adults"},{value:"toddlers",label:"Toddlers"},
  {value:"kids",label:"Kids"},{value:"teens",label:"Teens"},{value:"open-mat",label:"Open Mat"}
];
export type DayPlan={day:TodaySchedule;status:SiteStatus|null;items:TodayScheduleItem[];events:AcademyEvent[];special:boolean;uncertain:boolean};
export function resolveDay(day:TodaySchedule,events:AcademyEvent[],manual?:SiteStatus|null,cmsUncertain=false):DayPlan{
  const onDay=events.filter(e=>e.startDate<=day.dateKey && (e.endDate||e.startDate)>=day.dateKey);
  const explicit=manual&&!manual.isDefault?manual:calendarStatusForDate(onDay,day.dateKey,day.dateKey);
  const closure=day.notices.find(n=>n.type==="Closure");
  const specialItems=day.items.filter(item=>item.calendar==="open-mat"&&!item.isRecurring);
  const status=explicit || (closure?{title:closure.title,statusType:"Closed" as const,message:closure.description||"Regular classes are not scheduled.",updatedAt:day.dateKey}:null);
  const closed=status?.statusType==="Closed"||status?.statusType==="Holiday Closure";
  const modified=status?.statusType==="Modified Schedule";
  const uncertain=cmsUncertain||day.feedStatus!=="complete" || (Boolean(closure)&&modified);
  const items=closed||day.hasClosure?[]:modified?day.items.filter(item=>item.isRecurring===false):day.items;
  return {day,status,items,events:onDay,special:!closed&&Boolean(modified||specialItems.length),uncertain};
}
export function matchesProgram(item:TodayScheduleItem,program:Program){
  return program==="all"||item.calendar===program||(program==="adult-gi"&&item.calendar==="open-mat");
}
export function nextClass(plans:DayPlan[],program:Program,currentMinutes:number){
  for(let index=0;index<plans.length;index++){
    const plan=plans[index];
    const item=plan.items.find(i=>matchesProgram(i,program)&&(index>0||i.endMinutes>currentMinutes));
    if(item)return {item,plan,index,inProgress:index===0&&item.startMinutes<=currentMinutes};
  }
  return null;
}
export function dateShort(date:string,weekday=false){
  return new Intl.DateTimeFormat("en-US",{timeZone:"UTC",...(weekday?{weekday:"short" as const}:{month:"short" as const,day:"numeric" as const})}).format(new Date(date+"T12:00:00Z"));
}
