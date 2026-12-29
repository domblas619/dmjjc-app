import {Badge} from "@/components/badge";
import type {DayPlan,Program} from "@/lib/day-plan";
import {matchesProgram} from "@/lib/day-plan";
import {AlertTriangle,CalendarDays,CalendarPlus} from "lucide-react";

export function DayNotice({plan}:{plan:DayPlan}){
 const closed=plan.status?.statusType==="Closed"||plan.status?.statusType==="Holiday Closure";
 return <>
  {plan.status&&<div className={"rounded-xl border p-3 "+(closed?"border-red-300/40 bg-red-300/10":"border-academy-citrus/40 bg-academy-citrus/5")}><Badge tone={closed?"red":plan.special?"amber":"blue"}>{closed?"Closed":plan.status.statusType}</Badge><p className="mt-2 font-display text-lg font-semibold">{plan.status.title}</p><p className="mt-1 whitespace-pre-line text-sm leading-6 text-academy-mist">{plan.status.message}</p></div>}
  {!plan.status&&plan.special&&<div className="flex gap-2 items-center text-sm font-semibold text-academy-citrus"><CalendarDays size={18}/>Special open mat</div>}
  {plan.uncertain&&<p role="status" className="flex gap-2 items-start rounded-xl border border-academy-citrus/30 p-3 text-sm text-academy-mist"><AlertTriangle size={17} className="shrink-0 text-academy-citrus"/>Calendar information may be incomplete. Confirm with The Club before visiting.</p>}
 </>;
}
export function ClassRows({plan,program,limit}:{plan:DayPlan;program:Program;limit?:number}){
 const items=plan.items.filter(item=>matchesProgram(item,program)).slice(0,limit??Infinity);
 return items.length?<div className="divide-y divide-white/10 overflow-hidden rounded-xl bg-academy-panel border border-white/10">
   {items.map(item=><div key={item.id} className="grid grid-cols-[84px_minmax(0,1fr)_44px] gap-2 items-center min-h-14 px-3 py-2"><span className="text-sm font-semibold tabular-nums text-academy-accent">{item.timeLabel}</span><span className="text-sm font-semibold leading-5">{item.displayTitle}</span><a href={"/api/calendar?date="+plan.day.dateKey+"&class="+encodeURIComponent(item.id)} download="dmjjc-calendar.ics" aria-label={"Add "+item.title+" to calendar"} className="grid size-11 place-items-center rounded-lg text-academy-accent hover:bg-academy-charcoal"><CalendarPlus size={18} aria-hidden="true"/></a></div>)}
  </div>:<div className="rounded-xl bg-academy-charcoal/70 p-3 text-sm text-academy-mist">{plan.uncertain?"No verified classes shown.":plan.special&&plan.status?"See the modified schedule above.":plan.status?.statusType==="Closed"?"No regular classes scheduled.":"No classes listed for this program."}</div>;
}
