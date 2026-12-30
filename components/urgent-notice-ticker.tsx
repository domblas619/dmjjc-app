import {ArrowRight} from "lucide-react";
import {Badge} from "@/components/badge";
import {ReadingSheet} from "@/components/reading-sheet";
import {AnnouncementDetails} from "@/components/entry-details";
import {truncateText} from "@/lib/video-embed";
import type {Announcement} from "@/lib/types";

export function UrgentNoticeTicker({announcements}:{announcements:Announcement[]}){
 if(!announcements.length)return null;
 const primary=announcements[0],extra=announcements.length-1;
 return <section className="mx-auto max-w-6xl px-4 pt-2 md:px-8">
  <ReadingSheet title={extra>0?"Today's notices":primary.title} triggerLabel={extra>0?"Read today's notices":"Read "+primary.title}
   triggerClassName="flex flex-col gap-3 rounded-xl border border-academy-citrus/25 bg-academy-panel p-4 md:flex-row md:items-center md:justify-between" trigger={<>
    <span className="min-w-0">
     <span className="flex flex-wrap items-center gap-2"><span className="text-[.68rem] font-black uppercase tracking-[.22em] text-academy-accent">Today&apos;s Notice</span><Badge tone={primary.category==="Closure"?"red":"amber"} className="px-2 py-0.5 text-[10px] tracking-[.12em]">{primary.category}</Badge>{extra>0&&<Badge className="px-2 py-0.5 text-[10px] tracking-[.12em]">{extra+1} notices</Badge>}</span>
     <span className="mt-1 block font-display text-lg font-semibold leading-tight text-academy-foreground md:text-xl">{primary.title}</span>
     <span className="block max-w-4xl text-sm font-medium leading-6 text-academy-mist line-clamp-2">{truncateText(primary.body.replace(/\*\*/g,""),132)}</span>
    </span>
    <span className="inline-flex min-h-10 self-start shrink-0 items-center gap-2 rounded-lg bg-academy-charcoal px-3 text-sm font-semibold text-academy-accent">{extra>0?"View notices":"Read notice"}<ArrowRight size={15} aria-hidden="true"/></span>
   </>}>
   <div className="divide-y divide-white/10">{announcements.map(a=><div key={a.slug} className="py-5 first:pt-0 last:pb-0"><AnnouncementDetails announcement={a} showTitle={extra>0}/></div>)}</div>
  </ReadingSheet>
 </section>;
}
