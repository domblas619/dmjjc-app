import {urgentClient,hasSanityConfig} from "@/lib/sanity/client";
import {isScheduledCalendarAlertDue,calendarAlertCategory} from "@/lib/calendar-status";
import {dispatchPushJob} from "@/lib/push/jobs";

type ScheduledCalendarEntry={_id:string;title:string;description?:string;publishAt?:string;startDate:string;endDate?:string;sendPushAlert?:boolean;scheduleImpact?:string;eventType?:string;dayOverrides?:unknown[]};
export async function sendDueCalendarAlerts(now=new Date()){
  if(!hasSanityConfig)return [];
  const entries=await urgentClient.fetch<ScheduledCalendarEntry[]>(
    `*[_type=="event" && defined(publishAt) && sendPushAlert==true && dateTime(publishAt)<=dateTime(now())]{_id,title,description,publishAt,startDate,endDate,sendPushAlert,scheduleImpact,eventType,dayOverrides[]{impact}}`,
    {},{cache:"no-store"}
  );
  const results=[];
  for(const event of entries.filter(e=>isScheduledCalendarAlertDue(e,now))){
    results.push(await dispatchPushJob(`calendar-publish:${event._id}:${event.startDate}`,{
      title:event.title||"Important Date",body:event.description||"Check the latest event or closure details.",url:"/events",tag:`calendar-${event._id}`,category:calendarAlertCategory(event)
    }));
  }
  return results;
}
