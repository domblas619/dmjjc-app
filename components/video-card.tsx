import Image from "next/image";
import Link from "next/link";
import {PlayCircle} from "lucide-react";
import {Badge} from "@/components/badge";
import {truncateText} from "@/lib/video-embed";
import type {Video} from "@/lib/types";
export function VideoCard({video}:{video:Video}){
 return <article className="rounded-2xl overflow-hidden bg-academy-panel border border-white/10">
  <Link href={"/videos/"+encodeURIComponent(video.slug)} className="tap-spring block" aria-label={"Watch "+video.title}>
   <div className="relative aspect-video bg-academy-charcoal">
    {video.thumbnail?<Image src={video.thumbnail} alt="" fill sizes="(min-width:768px) 33vw,100vw" className="object-cover"/>:<span className="media-frame block size-full"/>}
    <span className="absolute inset-0 grid place-items-center bg-black/15"><PlayCircle size={48} className="text-white drop-shadow-lg" aria-hidden="true"/></span>
    {video.duration&&<span className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-xs text-white">{video.duration}</span>}
   </div>
   <div className="p-4"><div className="flex flex-wrap gap-2"><Badge tone="blue">{video.category}</Badge><Badge>{video.level}</Badge></div><h3 className="mt-2 font-display text-xl font-semibold leading-tight">{video.title}</h3>{video.instructor&&<p className="mt-1 text-xs text-academy-muted">{video.instructor}</p>}<p className="mt-2 text-sm leading-5 text-academy-mist line-clamp-2">{truncateText(video.description.replace(/\*\*/g,""),120)}</p></div>
  </Link>
 </article>;
}
