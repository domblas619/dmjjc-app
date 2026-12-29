import Image from "next/image";
import Link from "next/link";
import {ChevronRight,Pin} from "lucide-react";
import {formatDate} from "@/lib/format";
import {announcementHref,updateTopic} from "@/lib/announcement-display";
import type {Announcement} from "@/lib/types";
import {truncateText} from "@/lib/video-embed";
export function AnnouncementCard({announcement}:{announcement:Announcement}){
 return <article className="rounded-xl bg-academy-panel border border-white/10">
  <Link href={announcementHref(announcement.slug)} className="tap-spring flex items-start gap-3 p-3.5">
   {announcement.image&&<span className="relative size-[76px] shrink-0 overflow-hidden rounded-lg bg-academy-charcoal"><Image src={announcement.image} alt="" fill sizes="80px" className="object-cover"/></span>}
   <div className="min-w-0 flex-1">
    <p className="flex flex-wrap items-center gap-1 text-xs font-semibold text-academy-accent">{announcement.isPinned&&<Pin size={13} className="text-academy-citrus" aria-label="Pinned"/>}{updateTopic(announcement)} <span className="text-academy-muted">· {formatDate(announcement.publishedAt)}</span></p>
    <h3 className="mt-1 font-display text-lg font-semibold leading-snug">{announcement.title}</h3>
    <p className="mt-1.5 text-sm leading-5 text-academy-mist line-clamp-2">{truncateText(announcement.body.replace(/\*\*/g,""),120)}</p>
   </div>
   <ChevronRight size={18} className="self-center shrink-0 text-academy-muted" aria-hidden="true"/>
  </Link>
 </article>;
}
