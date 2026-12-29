import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {ArrowLeft,ArrowUpRight} from "lucide-react";
import {PageSection} from "@/components/page-section";
import {Badge} from "@/components/badge";
import {ImageLightbox} from "@/components/image-lightbox";
import {FormattedText} from "@/components/formatted-text";
import {getAnnouncements} from "@/lib/sanity/queries";
import {formatDate} from "@/lib/format";
import {updateTopic} from "@/lib/announcement-display";

type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;return {title:(await getAnnouncements()).find(a=>a.slug===slug)?.title||"Update"}}
export default async function AnnouncementDetail({params}:Props){
 const {slug}=await params,announcement=(await getAnnouncements()).find(a=>a.slug===slug);
 if(!announcement)notFound();
 const showCta=announcement.showCta??Boolean(announcement.ctaLabel&&announcement.ctaUrl);
 return <PageSection>
  <Link href="/updates" className="tap-spring min-h-11 inline-flex items-center gap-2 text-academy-accent font-semibold text-sm"><ArrowLeft size={17}/>All updates</Link>
  <div className="mt-3 flex items-center gap-2"><Badge>{updateTopic(announcement)}</Badge><span className="text-xs text-academy-muted">{formatDate(announcement.publishedAt)}</span></div>
  <h1 className="mt-3 font-display text-3xl font-semibold leading-tight">{announcement.title}</h1>
  {announcement.image&&<div className="mt-5"><ImageLightbox src={announcement.image} alt={announcement.title}><div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-academy-panel"><Image src={announcement.image} alt="" fill sizes="(min-width:768px) 600px, 100vw" className="object-contain"/></div></ImageLightbox></div>}
  <p className="mt-5 text-base text-academy-mist leading-7 whitespace-pre-line"><FormattedText value={announcement.body}/></p>
  {showCta&&announcement.ctaUrl&&announcement.ctaLabel&&<Link href={announcement.ctaUrl} target="_blank" rel="noreferrer" className="tap-spring mt-6 flex items-center justify-between gap-2 min-h-12 rounded-xl bg-academy-blue text-[#101319] font-semibold px-4">{announcement.ctaLabel}<ArrowUpRight size={18}/></Link>}
 </PageSection>
}
