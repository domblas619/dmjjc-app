import Image from "next/image";
import Link from "next/link";
import {ArrowRight,ChevronRight,PlayCircle,Pin} from "lucide-react";
import {Badge} from "@/components/badge";
import {ReadingSheet} from "@/components/reading-sheet";
import {AnnouncementDetails,EventDetails,VideoDetails} from "@/components/entry-details";
import {ClassRows,DayNotice} from "@/components/day-plan-view";
import {formatDate} from "@/lib/format";
import {calendarImpactLabel} from "@/lib/calendar-status";
import {updateTopic} from "@/lib/announcement-display";
import {truncateText} from "@/lib/video-embed";
import type {DayPlan} from "@/lib/day-plan";
import type {AcademyEvent,Announcement,Video} from "@/lib/types";

const cardClass="rounded-xl border border-academy-line/10 bg-academy-panel p-3.5 hover:border-academy-accent/40";
const arrow=<ChevronRight size={18} className="self-center shrink-0 text-academy-muted group-hover:text-academy-accent" aria-hidden="true"/>;
function previewText(value:string,length:number){return truncateText(value.replace(/\*\*/g,""),length)}
function Thumbnail({src}:{src:string}){
 return <span className="relative size-[76px] shrink-0 overflow-hidden rounded-lg bg-academy-charcoal"><Image src={src} alt="" fill sizes="80px" className="object-cover"/></span>;
}
export function EventPreviewList({events}:{events:AcademyEvent[]}){
 return <div className="space-y-2">
  {events.map(event=>{
   const impact=calendarImpactLabel(event);
   const eventDate=new Date(event.startDate+"T12:00:00");
   const month=new Intl.DateTimeFormat("en-US",{month:"short"}).format(eventDate);
   const day=new Intl.DateTimeFormat("en-US",{day:"2-digit"}).format(eventDate);
   const meta=[event.image?formatDate(event.startDate):undefined,event.endDate&&event.endDate!==event.startDate?"Through "+formatDate(event.endDate):undefined,event.time,event.location].filter(Boolean).join(" · ");
   return <article key={event.slug}>
    <ReadingSheet title={event.title} triggerClassName={cardClass+" flex items-start gap-3"} trigger={<>
      {event.image?<Thumbnail src={event.image}/>:<span className="flex min-h-16 w-[62px] shrink-0 flex-col items-center justify-center rounded-lg border border-white/10 bg-academy-charcoal px-1 py-2 text-center"><span className="text-xs font-bold uppercase tracking-wider text-academy-accent">{month}</span><span className="font-display text-3xl font-semibold leading-none">{day}</span></span>}
      <span className="min-w-0 flex-1">
       <span className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-academy-accent">{event.eventType} {impact&&<Badge tone="amber">{impact}</Badge>}</span>
       <span className="mt-1 block break-words font-display text-lg font-semibold leading-snug">{event.title}</span>
       <span className="mt-1 block text-xs font-medium text-academy-muted">{meta}</span>
       <span className="mt-1.5 block text-sm leading-5 text-academy-mist line-clamp-2">{previewText(event.description,130)}</span>
      </span>{arrow}
     </>}>
     <EventDetails event={event}/>
    </ReadingSheet>
   </article>;
  })}
 </div>;
}
export function AnnouncementPreviewList({announcements}:{announcements:Announcement[]}){
 return <div className="space-y-2">
  {announcements.map(announcement=><article key={announcement.slug}>
   <ReadingSheet title={announcement.title} triggerClassName={cardClass+" flex items-start gap-3"} trigger={<>
    {announcement.image&&<Thumbnail src={announcement.image}/>}
    <span className="min-w-0 flex-1">
     <span className="flex flex-wrap items-center gap-1 text-xs font-semibold text-academy-accent">{announcement.isPinned&&<Pin size={13} className="text-academy-citrus" aria-label="Pinned"/>}{updateTopic(announcement)} <span className="text-academy-muted">· {formatDate(announcement.publishedAt)}</span></span>
     <span className="mt-1 block break-words font-display text-lg font-semibold leading-snug">{announcement.title}</span>
     <span className="mt-1.5 block text-sm leading-5 text-academy-mist line-clamp-2">{previewText(announcement.body,120)}</span>
    </span>{arrow}
   </>}>
    <AnnouncementDetails announcement={announcement}/>
   </ReadingSheet>
  </article>)}
 </div>;
}
export function FeaturedVideoPreview({video}:{video:Video}){
 return <ReadingSheet title={video.title} triggerLabel={"View video: "+video.title} triggerClassName={cardClass+" grid gap-4 sm:grid-cols-[auto_1fr_auto] sm:items-center"} trigger={<>
  {video.thumbnail?<span className="relative block aspect-video w-full overflow-hidden rounded-xl bg-academy-charcoal sm:w-44"><Image src={video.thumbnail} alt="" fill sizes="(min-width:640px) 176px, 100vw" className="object-cover"/><span className="absolute inset-0 grid place-items-center bg-black/20"><PlayCircle size={36} className="text-white" aria-hidden="true"/></span></span>:<span className="grid size-14 place-items-center rounded-xl bg-academy-charcoal text-academy-accent"><PlayCircle size={28} aria-hidden="true"/></span>}
  <span className="min-w-0">
   <span className="block text-xs font-semibold text-academy-muted">{video.category} · {video.level}</span>
   <span className="mt-1 block font-display text-xl font-semibold leading-tight text-academy-foreground transition group-hover:text-academy-accent md:text-2xl">{video.title}</span>
   <span className="mt-2 block text-sm font-medium leading-6 text-academy-mist line-clamp-2">{previewText(video.description,150)}</span>
   <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-academy-accent">Watch / read more <ArrowRight size={15} aria-hidden="true"/></span>
  </span><span className="hidden sm:block">{arrow}</span>
 </>}>
  <VideoDetails video={video}/>
 </ReadingSheet>;
}
export function SpecialDatePreview({plan}:{plan:DayPlan}){
 const title=plan.status?.title||"Special schedule";
 return <ReadingSheet title={title+" · "+plan.day.dateLabel} triggerClassName="flex items-start gap-3 rounded-xl border border-academy-citrus/30 bg-academy-panel p-4" trigger={<>
  <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-academy-citrus">{plan.day.dateLabel} · Special schedule</span><span className="mt-1 block font-display text-lg font-semibold leading-tight">{plan.items.map(item=>item.displayTitle+" · "+item.timeLabel).join(" / ")||plan.status?.title||"Check schedule"}</span></span>{arrow}
 </>}>
  <div className="space-y-4"><DayNotice plan={plan}/><ClassRows plan={plan} program="all"/><Link href={"/events?date="+plan.day.dateKey} className="tap-spring flex min-h-11 items-center justify-between gap-2 rounded-xl bg-academy-blue px-4 text-sm font-semibold text-[#101319]">View calendar <ArrowRight size={17} aria-hidden="true"/></Link></div>
 </ReadingSheet>;
}
