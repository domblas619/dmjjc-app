import Image from "next/image";
import Link from "next/link";
import {ArrowUpRight,CalendarDays,CalendarPlus,MapPin,Users} from "lucide-react";
import {Badge} from "@/components/badge";
import {FormattedText} from "@/components/formatted-text";
import {updateTopic} from "@/lib/announcement-display";
import {calendarImpactLabel} from "@/lib/calendar-status";
import {formatDate} from "@/lib/format";
import {getEmbeddableVideoUrl,safeExternalVideoUrl} from "@/lib/video-embed";
import type {AcademyEvent,Announcement,Video} from "@/lib/types";

const actionClass="tap-spring flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-academy-blue px-4 py-3 text-sm font-semibold text-[#101319]";
function EntryImage({src,title}:{src?:string;title:string}){
 return src?<div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-academy-black"><Image src={src} alt={title} fill sizes="(min-width:768px) 620px, 100vw" className="object-contain"/></div>:null;
}
function EntryAction({href,label}:{href:string;label:string}){
 return <Link href={href} target="_blank" rel="noreferrer" className={actionClass}>{label}<ArrowUpRight size={19} className="shrink-0" aria-hidden="true"/></Link>;
}
function Body({value}:{value:string}){
 return <p className="whitespace-pre-line break-words text-base leading-7 text-academy-mist"><FormattedText value={value}/></p>;
}
export function AnnouncementDetails({announcement,showTitle=false}:{announcement:Announcement;showTitle?:boolean}){
 const showCta=announcement.showCta??Boolean(announcement.ctaLabel&&announcement.ctaUrl);
 return <div className="space-y-4">
  {showTitle&&<h3 className="font-display text-xl font-semibold leading-tight">{announcement.title}</h3>}
  <div className="flex flex-wrap items-center gap-2"><Badge tone={announcement.category==="Closure"?"red":announcement.category==="Schedule"?"amber":"blue"}>{updateTopic(announcement)}</Badge><span className="text-xs text-academy-muted">{formatDate(announcement.publishedAt)}</span></div>
  <EntryImage src={announcement.image} title={announcement.title}/>
  <Body value={announcement.body}/>
  {showCta&&announcement.ctaUrl&&announcement.ctaLabel&&<EntryAction href={announcement.ctaUrl} label={announcement.ctaLabel}/>}
 </div>;
}
export function EventDetails({event}:{event:AcademyEvent}){
 const impact=calendarImpactLabel(event),showEnd=event.endDate&&event.endDate!==event.startDate;
 const showCta=event.showCta??Boolean(event.ctaUrl||event.registrationUrl),ctaUrl=event.ctaUrl||event.registrationUrl;
 return <div className="space-y-4">
  <div className="flex flex-wrap gap-2"><Badge tone={impact?"amber":"blue"}>{event.eventType}</Badge>{impact&&<Badge tone="amber">{impact}</Badge>}{event.statusBadge&&event.statusBadge!==impact&&<Badge tone="neutral">{event.statusBadge}</Badge>}</div>
  <div className="space-y-2 text-sm font-medium text-academy-muted">
   <p className="flex items-start gap-2"><CalendarDays size={18} className="shrink-0 text-academy-accent" aria-hidden="true"/><span>{formatDate(event.startDate)}{showEnd? " – "+formatDate(event.endDate as string):""}{event.time?" · "+event.time:""}</span></p>
   {!!event.location&&<p className="flex items-start gap-2"><MapPin size={18} className="shrink-0 text-academy-accent" aria-hidden="true"/><span>{event.location}</span></p>}
   {!!event.audience&&<p className="flex items-start gap-2"><Users size={18} className="shrink-0 text-academy-accent" aria-hidden="true"/><span>{event.audience}</span></p>}
  </div>
  <EntryImage src={event.image} title={event.title}/>
  <Body value={event.description}/>
  {!!event.dayOverrides?.length&&<div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-academy-panel px-3">
   {event.dayOverrides.map(day=><div key={day.date} className="py-3"><p className="text-sm font-semibold text-academy-accent">{formatDate(day.date)} · {day.impact==="closed"?"No regular classes":day.impact==="modified"?"Modified classes":"Regular classes"}</p>{day.message&&<p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-academy-mist"><FormattedText value={day.message}/></p>}</div>)}
  </div>}
  <a href={"/api/calendar?event="+encodeURIComponent(event.slug)} download="dmjjc-calendar.ics" className="tap-spring inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-academy-panel px-4 text-sm font-semibold text-academy-accent"><CalendarPlus size={18} aria-hidden="true"/>Save date</a>
  {showCta&&ctaUrl&&<EntryAction href={ctaUrl} label={event.ctaLabel||"Details / RSVP"}/>}
 </div>;
}
export function VideoDetails({video}:{video:Video}){
 const embed=getEmbeddableVideoUrl(video.videoUrl),watch=safeExternalVideoUrl(video.videoUrl);
 const showCta=video.showCta??Boolean(video.ctaLabel&&video.ctaUrl);
 return <div className="space-y-4">
  <div className="flex flex-wrap gap-2"><Badge tone="blue">{video.category}</Badge><Badge>{video.level}</Badge>{video.duration&&<Badge tone="neutral">{video.duration}</Badge>}</div>
  {video.instructor&&<p className="text-sm text-academy-muted">{video.instructor}</p>}
  {embed?<div data-no-sheet-drag className="aspect-video overflow-hidden rounded-xl bg-black"><iframe className="size-full" src={embed} title={video.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/></div>:<EntryImage src={video.thumbnail} title={video.title}/>}
  <Body value={video.description}/>
  {watch&&<EntryAction href={watch} label={embed?"Open video on original site":"Watch video"}/>}
  {showCta&&video.ctaLabel&&video.ctaUrl&&<EntryAction href={video.ctaUrl} label={video.ctaLabel}/>}
  <p className="rounded-xl border border-academy-accent/20 bg-academy-panel p-4 text-sm font-semibold leading-6 text-academy-mist">Practice with control. If you are unsure about a technique, ask a coach before drilling it at home.</p>
 </div>;
}
