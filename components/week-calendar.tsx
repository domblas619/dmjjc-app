"use client";
import {useEffect,useState} from "react";
import {CalendarDays,ArrowUpRight} from "lucide-react";
import Link from "next/link";
import {useProgram,ProgramPicker} from "@/components/program-picker";
import {DayNotice,ClassRows} from "@/components/day-plan-view";
import {EventCard} from "@/components/event-card";
import {dateShort,type DayPlan} from "@/lib/day-plan";
import {EventsBoard} from "@/components/events-board";
import type {AcademyEvent} from "@/lib/types";

export function WeekCalendar({plans,events,initialDate}:{plans:DayPlan[];events:AcademyEvent[];initialDate?:string}){
 const {program,select}=useProgram();
 const [date,setDate]=useState(initialDate||plans[0]?.day.dateKey);
 useEffect(()=>{if(initialDate)setDate(initialDate)},[initialDate]);
 const selected=plans.find(p=>p.day.dateKey===date)||plans[0];
 if(!selected)return null;
 const eventTitles=new Set(selected.events.map(e=>e.title.toLowerCase()));
 const notices=selected.day.notices.filter(n=>n.type!=="Closure"&&!eventTitles.has(n.title.toLowerCase()));
 const laterEvents=events.filter(e=>e.startDate>plans[plans.length-1].day.dateKey);
 return <div className="space-y-6">
  <div className="rounded-2xl border border-white/10 bg-academy-panel p-3 sm:p-4 space-y-4">
   <div className="flex justify-between items-center gap-2"><h2 className="font-display text-lg font-semibold">Next 7 days</h2><span className="text-xs font-semibold text-academy-muted">Pacific time</span></div>
   <div className="grid grid-cols-7 gap-1" role="group" aria-label="Choose a calendar date" data-no-swipe>
    {plans.map((plan,i)=>{
     const active=plan.day.dateKey===selected.day.dateKey,closed=plan.status?.statusType==="Closed"||plan.status?.statusType==="Holiday Closure";
     return <button key={plan.day.dateKey} type="button" aria-pressed={active} aria-label={plan.day.dateLabel+(closed?", closed":plan.special?", modified schedule":"")} onClick={()=>setDate(plan.day.dateKey)} className={"tap-spring min-w-0 rounded-xl min-h-[64px] py-2 flex flex-col items-center gap-1 "+(active?"bg-academy-blue text-[#101319]":"bg-academy-charcoal text-academy-foreground")}>
      <span className="text-[10px] font-semibold">{i===0?"Today":dateShort(plan.day.dateKey,true)}</span><span className="text-lg font-semibold font-display">{Number(plan.day.dateKey.slice(-2))}</span>
      <span aria-hidden="true" className={"size-1.5 rounded-full "+(closed?"bg-red-300":plan.special?"bg-academy-citrus":plan.events.length?"bg-academy-accent":active?"bg-[#101319]/30":"bg-white/20")}/>
     </button>;
    })}
   </div>
   <ProgramPicker program={program} onSelect={select}/>
  </div>
  <section className="space-y-3" aria-label={selected.day.dateLabel}>
   <div className="flex items-center justify-between gap-2"><h2 className="font-display text-2xl font-semibold">{dateShort(selected.day.dateKey,true)}, {dateShort(selected.day.dateKey)}</h2><Link href={selected.day.sourceUrl} target="_blank" rel="noreferrer" className="min-h-11 shrink-0 flex items-center gap-1 text-xs font-semibold text-academy-accent">Full schedule <ArrowUpRight size={16}/></Link></div>
   <DayNotice plan={selected}/>
   {notices.map(n=><p className="rounded-xl bg-academy-panel p-3 text-sm" key={n.id}><CalendarDays size={17} className="inline text-academy-accent mr-2"/>{n.title}{n.description&&<span className="block mt-1 text-academy-muted">{n.description}</span>}</p>)}
   <ClassRows plan={selected} program={program}/>
   {selected.events.length>0&&<div className="space-y-3 pt-1"><h3 className="text-sm font-semibold uppercase tracking-wider text-academy-muted">Club events</h3>{selected.events.map(e=><EventCard key={e.slug} event={e}/>)}</div>}
  </section>
  {laterEvents.length>0&&<section className="space-y-3"><h2 className="font-display text-2xl font-semibold">Further ahead</h2><EventsBoard events={laterEvents}/></section>}
 </div>;
}
