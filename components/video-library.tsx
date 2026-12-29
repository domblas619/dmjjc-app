"use client";
import {useMemo,useRef,useState} from "react";
import {Search,SlidersHorizontal,X} from "lucide-react";
import {VideoCard} from "@/components/video-card";
import type {Video,VideoCategory,VideoLevel} from "@/lib/types";
const categories: Array<VideoCategory|"All">=["All","Kids","Adults","Fundamentals","Drills","At-Home Training","No-Gi"];
const levels:Array<VideoLevel|"All">=["All","Beginner","Intermediate","Advanced","All Levels"];
export function VideoLibrary({videos}:{videos:Video[]}){
 const [category,setCategory]=useState<VideoCategory|"All">("All"),[level,setLevel]=useState<VideoLevel|"All">("All"),[search,setSearch]=useState("");
 const sheet=useRef<HTMLDialogElement>(null);
 const filtered=useMemo(()=>videos.filter(v=>(category==="All"||v.category===category)&&(level==="All"||v.level===level||v.level==="All Levels")&&(!search.trim()||`${v.title} ${v.description} ${v.category} ${v.level} ${v.instructor||""} ${v.tags?.join(" ")||""}`.toLowerCase().includes(search.trim().toLowerCase()))),[videos,category,level,search]);
 const count=Number(category!=="All")+Number(level!=="All");
 function clear(){setCategory("All");setLevel("All");setSearch("")}
 return <div className="space-y-4">
  <div className="flex items-center gap-2">
   <label className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-xl bg-academy-panel border border-white/10 px-3 focus-within:border-academy-accent">
    <Search size={19} className="shrink-0 text-academy-accent" aria-hidden="true"/><span className="sr-only">Search videos</span>
    <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search techniques…" className="min-w-0 w-full bg-transparent outline-none text-base"/>
    {!!search&&<button type="button" aria-label="Clear search" className="size-11 shrink-0 -mr-2 grid place-items-center" onClick={()=>setSearch("")}><X size={18}/></button>}
   </label>
   <button type="button" aria-haspopup="dialog" onClick={()=>sheet.current?.showModal()} className="tap-spring min-h-12 rounded-xl bg-academy-panel border border-white/10 px-3 flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal size={18} className="text-academy-accent"/>Filters{count>0&&<span className="rounded-full bg-academy-blue px-1.5 text-xs text-[#101319]">{count}</span>}</button>
  </div>
  <div className="flex items-center justify-between"><p role="status" className="text-xs text-academy-muted font-semibold">{filtered.length} {filtered.length===1?"video":"videos"}</p>{(count>0||search)&&<button type="button" onClick={clear} className="min-h-11 text-sm font-semibold text-academy-accent">Clear filters</button>}</div>
  {filtered.length?<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(v=><VideoCard key={v.slug} video={v}/>)}</div>:<div className="rounded-xl p-4 bg-academy-panel"><p className="text-sm text-academy-mist">{videos.length?"No videos match those filters.":"Training videos will appear here."}</p>{videos.length>0&&<button type="button" onClick={clear} className="min-h-11 text-sm text-academy-accent">Clear and try again</button>}</div>}
  <dialog ref={sheet} className="m-0 mt-auto w-full max-w-none rounded-t-2xl bg-academy-charcoal text-academy-foreground p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] backdrop:bg-black/65 sm:m-auto sm:max-w-md sm:rounded-2xl" aria-label="Video filters" onClick={e=>{if(e.target===sheet.current)sheet.current?.close()}}>
   <div className="flex items-center justify-between mb-3"><h2 className="font-display text-2xl font-semibold">Filters</h2><button type="button" aria-label="Close filters" onClick={()=>sheet.current?.close()} className="size-11 grid place-items-center"><X size={20}/></button></div>
   <p className="text-xs uppercase tracking-wider font-semibold text-academy-muted">Category</p><div className="mt-2 flex flex-wrap gap-2">{categories.map(c=><button key={c} type="button" aria-pressed={category===c} onClick={()=>setCategory(c)} className={"min-h-11 px-3 rounded-xl text-sm font-semibold "+(category===c?"bg-academy-blue text-[#101319]":"bg-academy-panel")}>{c}</button>)}</div>
   <p className="mt-4 text-xs uppercase tracking-wider font-semibold text-academy-muted">Level</p><div className="mt-2 flex flex-wrap gap-2">{levels.map(v=><button key={v} type="button" aria-pressed={level===v} onClick={()=>setLevel(v)} className={"min-h-11 px-3 rounded-xl text-sm font-semibold "+(level===v?"bg-academy-blue text-[#101319]":"bg-academy-panel")}>{v}</button>)}</div>
   <button type="button" onClick={()=>sheet.current?.close()} className="mt-6 min-h-12 w-full bg-academy-blue text-[#101319] rounded-xl font-semibold">Show {filtered.length} {filtered.length===1?"video":"videos"}</button>
  </dialog>
 </div>;
}
