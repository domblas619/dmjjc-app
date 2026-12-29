import type { Metadata } from "next";
import { WeekCalendar } from "@/components/week-calendar";
import { PageSection } from "@/components/page-section";
import { getUpcomingEvents } from "@/lib/content-filters";
import { getEvents,getSiteStatus } from "@/lib/sanity/queries";
import {getWeekSchedules} from "@/lib/schedule";
import {resolveDay} from "@/lib/day-plan";

export const metadata: Metadata = {title:"Calendar"};
export const revalidate = 30;
export default async function EventsPage({searchParams}:{searchParams:Promise<{date?:string}>}){
 const {date}=await searchParams;
 const [events,week,status]=await Promise.all([getEvents(),getWeekSchedules(),getSiteStatus()]);
 const plans=week.map((day,index)=>resolveDay(day,events,index===0?status:null));
 const initialDate=plans.some(p=>p.day.dateKey===date)?date:undefined;
 return <PageSection title="Calendar" description="Plan your training and see schedule changes."><WeekCalendar plans={plans} events={getUpcomingEvents(events)} initialDate={initialDate}/></PageSection>;
}
