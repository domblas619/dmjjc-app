"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {ArrowRight,CalendarDays,Clock3} from "lucide-react";
import {HomeSetupCard} from "@/components/app-setup";
import {Badge} from "@/components/badge";
import {ProgramPicker,useProgram} from "@/components/program-picker";
import {ClassRows,DayNotice} from "@/components/day-plan-view";
import {nextClass,dateShort,matchesProgram,type DayPlan} from "@/lib/day-plan";
import {useRouter} from "next/navigation";

export function NextClassHome({plans,initialMinutes}:{plans:DayPlan[];initialMinutes:number}){
 const {program,select}=useProgram();
 const [minutes,setMinutes]=useState(initialMinutes);
 const [expanded,setExpanded]=useState(false);
 const router=useRouter();
 useEffect(()=>{
   setMinutes(initialMinutes);
   const check=()=>{
     const now=new Date(),parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now);
     const value=(type:string)=>parts.find(p=>p.type===type)?.value||"";
     const date=[value("year"),value("month"),value("day")].join("-");
     setMinutes(Number(value("hour"))*60+Number(value("minute")));
     if(date!==plans[0]?.day.dateKey)router.refresh();
   };
   const timer=window.setInterval(check,60000);
   const visible=()=>{if(!document.hidden){check();router.refresh()}};
   document.addEventListener("visibilitychange",visible);
   return ()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",visible)};
 },[initialMinutes,plans,router]);
 const today=plans[0],upcoming=nextClass(plans,program,minutes);
 if(!today)return null;
 const later=upcoming&&upcoming.index>0;
 const remaining={...today,items:today.items.filter(i=>i.endMinutes>minutes)};
 return <section className="mx-auto max-w-6xl px-4 pt-5 pb-2 md:px-8">
  <div className="flex items-center justify-between gap-2 mb-3">
   <div><p className="text-xs font-semibold uppercase tracking-widest text-academy-muted">{today.day.dateLabel}</p><h1 className="font-display text-3xl font-semibold tracking-tight">Your training</h1></div>
   <Link href="/events" className="tap-spring flex min-h-11 items-center gap-2 rounded-xl bg-academy-charcoal px-3 text-sm font-semibold text-academy-accent"><CalendarDays size={18}/>Calendar</Link>
  </div>
  <HomeSetupCard />
  <div className="space-y-3 rounded-2xl bg-academy-panel border border-white/10 p-4 sm:p-5">
    <ProgramPicker program={program} onSelect={select}/>
    <DayNotice plan={today}/>
    <div className="rounded-xl bg-academy-black/70 border border-academy-blue/25 p-4">
    <div className="flex items-center justify-between gap-2">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-academy-accent"><Clock3 size={16}/>{upcoming?.inProgress?"Happening now":upcoming?"Next class":"Training schedule"}</p>
      {upcoming&&<Badge tone={upcoming.plan.special?"amber":"neutral"}>{later?(upcoming.index===1?"Tomorrow":dateShort(upcoming.plan.day.dateKey,true)):"Today"}</Badge>}
    </div>
    {upcoming?<><p className="mt-3 font-display text-[2.75rem] font-semibold leading-none text-academy-foreground tabular-nums">{upcoming.item.startLabel}</p>
      <p className="mt-2 font-display text-xl font-semibold leading-tight">{upcoming.item.displayTitle}</p>
      <p className="mt-1 text-sm text-academy-muted">{upcoming.item.timeLabel}{later?" · "+dateShort(upcoming.plan.day.dateKey):""} · Pacific time</p>
      {upcoming.plan.uncertain&&<p className="mt-2 text-xs text-academy-citrus">Calendar may be incomplete. Please verify.</p>}
    </>:<><p className="mt-3 font-display text-xl font-semibold">No upcoming classes shown</p><p className="mt-2 text-sm text-academy-muted">Check the calendar or contact The Club.</p></>}
    <Link href={upcoming?"/events?date="+upcoming.plan.day.dateKey:"/events"} className="mt-4 flex min-h-11 w-full items-center justify-between rounded-xl bg-academy-blue px-4 text-sm font-bold text-[#101319] tap-spring">View schedule <ArrowRight size={17}/></Link>
    </div>
    {remaining.items.some(item=>matchesProgram(item,program))&&<><button className="tap-spring min-h-11 w-full text-sm font-semibold text-academy-accent text-left" type="button" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{expanded?"Hide": "See"} remaining classes today</button>{expanded&&<ClassRows plan={remaining} program={program}/>}</>}
  </div>
 </section>;
}
