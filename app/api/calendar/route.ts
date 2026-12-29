import {getEvents} from "@/lib/sanity/queries";
import {getWeekSchedules} from "@/lib/schedule";
import {resolveDay} from "@/lib/day-plan";
import {calendarFile} from "@/lib/calendar-export";
import {NextResponse} from "next/server";

export const dynamic="force-dynamic";
export async function GET(request:Request){
 const q=new URL(request.url).searchParams,slug=q.get("event"),date=q.get("date"),classId=q.get("class");
 const events=await getEvents(true);
 let content:string|undefined;
 if(slug){
  const event=events.find(e=>e.slug===slug);
  // Calendar entries may contain descriptive times, so export the confirmed
  // date only and retain the descriptive time in the notes.
  if(event)content=calendarFile({id:event.slug,title:event.title,date:event.startDate,endDate:event.endDate,description:[event.time,event.description].filter(Boolean).join("\n"),location:event.location});
 }else if(date&&classId){
  const week=await getWeekSchedules();
  const day=week.find(d=>d.dateKey===date);
  const entry=day&&resolveDay(day,events).items.find(i=>i.id===classId);
  if(entry)content=calendarFile({id:entry.id+"-"+date,title:entry.title,date,startMinutes:entry.startMinutes,endMinutes:entry.endMinutes,location:entry.location});
 }
 if(!content)return NextResponse.json({ok:false,message:"Calendar entry is unavailable."},{status:404});
 return new Response(content,{headers:{"Content-Type":"text/calendar; charset=utf-8","Content-Disposition":"attachment; filename=dmjjc-calendar.ics","Cache-Control":"no-store"}});
}
