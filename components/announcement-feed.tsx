"use client";
import {useState} from "react";
import {AnnouncementCard} from "@/components/announcement-card";
import {updateTopics,updateTopic,type UpdateTopic} from "@/lib/announcement-display";
import type {Announcement} from "@/lib/types";
export function AnnouncementFeed({announcements,nowIso}:{announcements:Announcement[];nowIso:string}){
 const [topic,setTopic]=useState<UpdateTopic|"All">("All"),[archive,setArchive]=useState(false);
 const cutoff=new Date(nowIso).getTime()-60*86400000;
 const filtered=announcements.filter(a=>topic==="All"||updateTopic(a)===topic);
 const current=filtered.filter(a=>a.isPinned||Date.parse(a.publishedAt)>=cutoff),older=filtered.filter(a=>!current.includes(a));
 return <div className="space-y-4">
  <div className="flex gap-2 overflow-x-auto pb-1" data-no-swipe role="group" aria-label="Filter updates">
   {(["All",...updateTopics] as const).map(t=><button key={t} type="button" aria-pressed={topic===t} onClick={()=>setTopic(t)} className={"tap-spring min-h-11 rounded-xl px-3 shrink-0 text-sm font-semibold "+(topic===t?"bg-academy-blue text-[#101319]":"bg-academy-panel text-academy-foreground")}>{t}</button>)}
  </div>
  <div className="grid gap-2">{current.map(a=><AnnouncementCard key={a.slug} announcement={a}/>)}</div>
  {!current.length&&<p className="rounded-xl bg-academy-panel p-4 text-sm text-academy-muted">No recent updates in this category.</p>}
  {!!older.length&&<><button type="button" aria-expanded={archive} onClick={()=>setArchive(!archive)} className="tap-spring min-h-11 w-full rounded-xl bg-academy-charcoal px-4 font-semibold text-sm text-academy-accent">{archive?"Hide": "View"} older updates ({older.length})</button>{archive&&<div className="grid gap-2">{older.map(a=><AnnouncementCard key={a.slug} announcement={a}/>)}</div>}</>}
 </div>
}
