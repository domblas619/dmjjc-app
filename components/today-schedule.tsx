"use client";
import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, ArrowUpRight, CalendarDays } from "lucide-react";
import type { TodaySchedule, ScheduleCalendarKey } from "@/lib/schedule";
import type { SiteStatus } from "@/lib/types";

const programLabels: Record<ScheduleCalendarKey,string> = {"adult-gi":"Adults",toddlers:"Toddlers",kids:"Kids",teens:"Teens","open-mat":"Open mat"};

export function TodayScheduleSection({ schedule, status, compact = false, showFullScheduleLink = true }: { schedule: TodaySchedule; status?: SiteStatus; compact?: boolean; showFullScheduleLink?: boolean }) {
  const [program,setProgram]=useState<ScheduleCalendarKey|"all">("all");
  const explicitClosure=status?.statusType==="Closed"||status?.statusType==="Holiday Closure";
  const modified=status?.statusType==="Modified Schedule";
  const showRegular=!explicitClosure&&!modified&&!schedule.hasClosure;
  const programs=Object.keys(programLabels).filter(key=>schedule.items.some(item=>item.calendar===key)) as ScheduleCalendarKey[];
  const items=program==="all"?schedule.items:schedule.items.filter(item=>item.calendar===program);
  return (
    <div className={compact?"space-y-3":"space-y-5"}>
      {schedule.notices.length>0 && !explicitClosure && !modified && <div className="rounded-xl border border-academy-citrus/30 bg-academy-panel p-4">
        <div className="flex items-start gap-3"><AlertTriangle className="mt-0.5 shrink-0 text-academy-citrus" size={18} aria-hidden="true"/>
          <div className="min-w-0"><p className="text-xs font-semibold text-academy-citrus">Schedule notice</p><div className="mt-2 space-y-2">{schedule.notices.map(notice=><div key={notice.id}><h3 className="font-display text-lg font-semibold">{notice.title}</h3>{notice.description&&<p className="mt-1 whitespace-pre-line text-sm leading-6 text-academy-mist">{notice.description}</p>}</div>)}</div></div>
        </div></div>}
      {showRegular && schedule.feedStatus && schedule.feedStatus!=="complete" && <p role="status" className="flex items-start gap-2 rounded-xl border border-academy-citrus/30 bg-academy-panel p-3 text-sm leading-5 text-academy-mist"><AlertTriangle className="mt-0.5 shrink-0 text-academy-citrus" size={17}/> One or more calendar feeds are unavailable. The schedule below may be incomplete.</p>}
      {showRegular && programs.length>1 && <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Filter classes by program">
        {(["all",...programs] as const).map(key=><button type="button" key={key} aria-pressed={program===key} onClick={()=>setProgram(key)} className={`tap-spring min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold ${program===key?"bg-academy-blue text-[#101319]":"bg-academy-panel text-academy-mist"}`}>{key==="all"?"All classes":programLabels[key]}</button>)}
      </div>}
      {!showRegular ? <div className="rounded-xl border border-academy-line/10 bg-academy-panel p-4">
        <h3 className="font-display text-lg font-semibold">{modified?"Modified training schedule": "No regular classes today"}</h3>
        <p className="mt-1 text-sm leading-6 text-academy-mist">{modified?"See the published schedule update above for today’s classes and open mats.":"See today’s notice above before visiting the academy."}</p>
      </div> : items.length>0 ? <div className="space-y-2">
        {items.map(item=><article key={item.id} className="grid min-w-0 grid-cols-[100px_minmax(0,1fr)] items-center gap-3 rounded-xl border border-academy-line/10 bg-academy-panel px-3 py-3 sm:grid-cols-[132px_minmax(0,1fr)] sm:px-4">
          <p className="font-display text-base font-semibold leading-tight text-academy-blue tabular-nums sm:text-lg">{item.timeLabel}</p>
          <div className="min-w-0"><p className="text-base font-semibold leading-snug text-academy-foreground">{item.displayTitle}</p><p className="mt-0.5 text-xs text-academy-mist">{programLabels[item.calendar]}</p></div>
        </article>)}
      </div> : <div className="flex items-start gap-3 rounded-xl border border-academy-line/10 bg-academy-panel p-4">
        <CalendarDays size={22} className="shrink-0 text-academy-blue"/><div><h3 className="font-display text-lg font-semibold">{schedule.feedStatus==="unavailable"?"Schedule temporarily unavailable":program!=="all"?"No remaining classes in this program":"No more classes listed today"}</h3><p className="mt-1 text-sm leading-6 text-academy-mist">Check the full schedule or contact The Club before heading in.</p></div>
      </div>}
      {showFullScheduleLink&&<Link href={schedule.sourceUrl} target="_blank" rel="noreferrer" className="tap-spring inline-flex min-h-11 items-center gap-2 rounded-xl bg-academy-blue px-4 text-sm font-semibold text-[#101319]">Full Schedule <ArrowUpRight size={17} aria-hidden="true"/></Link>}
    </div>
  );
}
