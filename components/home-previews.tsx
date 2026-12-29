import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, PlayCircle } from "lucide-react";
import { Badge } from "@/components/badge";
import { ImageLightbox } from "@/components/image-lightbox";
import { formatDate } from "@/lib/format";
import { calendarImpactLabel } from "@/lib/calendar-status";
import { truncateText } from "@/lib/video-embed";
import type { AcademyEvent, Announcement, Video } from "@/lib/types";



export function EventPreviewList({ events }: { events: AcademyEvent[] }) {
  return (
    <div className="space-y-3">
      {events.map((event) => {
        const impact = calendarImpactLabel(event);
        const showEndDate = Boolean(event.endDate && event.endDate !== event.startDate);

        return (
          <article key={event.slug} className="grid gap-3 rounded-xl border border-academy-line/10 bg-academy-panel p-4 sm:grid-cols-[5.5rem_1fr] sm:gap-5">
            <div className="font-display text-lg font-black uppercase leading-tight text-academy-accent">
              {formatDate(event.startDate)}
            </div>
            <div>
              {event.image && (
                <div className="mb-4 max-w-xs">
                  <ImageLightbox src={event.image} alt={event.title}>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-academy-line/10 bg-academy-charcoal">
                      <Image src={event.image} alt="" fill sizes="(min-width: 640px) 20rem, 100vw" className="object-contain" />
                    </div>
                  </ImageLightbox>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-semibold leading-tight text-academy-foreground md:text-2xl">{event.title}</h3>
                {impact && <Badge tone="amber">{impact}</Badge>}
              </div>
              <p className="mt-2 text-sm font-semibold text-academy-muted">
                {event.eventType}
                {event.time ? ` · ${event.time}` : ""}
                {showEndDate ? ` · through ${formatDate(event.endDate as string)}` : ""}
                {event.location ? ` · ${event.location}` : ""}
              </p>
              <p className="mt-2 text-sm font-medium leading-6 text-academy-mist">{truncateText(event.description, 130)}</p>
              {(event.showCta ?? Boolean(event.ctaUrl || event.registrationUrl)) && (event.ctaUrl || event.registrationUrl) && (
                <Link
                  href={(event.ctaUrl || event.registrationUrl) as string}
                  target="_blank"
                  rel="noreferrer"
                  className="tap-spring mt-3 inline-flex min-h-9 items-center gap-2 border-b border-academy-blue text-xs font-semibold text-academy-accent hover:text-academy-foreground"
                >
                  {event.ctaLabel || "Details / RSVP"}
                  <ExternalLink size={14} aria-hidden="true" />
                </Link>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function AnnouncementPreviewList({ announcements }: { announcements: Announcement[] }) {
  return (
    <div className="space-y-3">
      {announcements.map((announcement) => (
        <article key={announcement.slug} className={`grid gap-3 rounded-xl border border-academy-line/10 bg-academy-panel p-4 ${announcement.image ? "sm:grid-cols-[7rem_1fr] sm:items-start" : ""}`}>
          {announcement.image && (
            <ImageLightbox src={announcement.image} alt={announcement.title}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-academy-line/10 bg-academy-charcoal">
                <Image
                  src={announcement.image}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 7rem, 100vw"
                  className="object-cover transition duration-500 group-hover/image:scale-[1.03]"
                />
              </div>
            </ImageLightbox>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-xl font-semibold leading-tight text-academy-foreground md:text-2xl">{announcement.title}</h3>
              {announcement.isPinned && <Badge tone="amber" className="px-2 py-0.5 text-[10px] tracking-[.12em]">Pinned</Badge>}
            </div>
            <p className="mt-2 text-xs font-semibold text-academy-muted">
              {announcement.category} · {formatDate(announcement.publishedAt)}
            </p>
            <p className="mt-2 text-sm font-medium leading-6 text-academy-mist">{truncateText(announcement.body, 150)}</p>
            {(announcement.showCta ?? Boolean(announcement.ctaLabel && announcement.ctaUrl)) && announcement.ctaLabel && announcement.ctaUrl && (
              <Link
                href={announcement.ctaUrl}
                target="_blank"
                rel="noreferrer"
                className="tap-spring mt-3 inline-flex min-h-9 items-center gap-2 border-b border-academy-blue text-xs font-semibold text-academy-accent hover:text-academy-foreground"
              >
                {announcement.ctaLabel}
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

export function FeaturedVideoPreview({ video }: { video: Video }) {
  return (
    <Link
      href={`/videos/${video.slug}`}
      className="tap-spring group grid gap-4 rounded-xl border border-academy-line/10 bg-academy-panel p-4 sm:grid-cols-[auto_1fr] sm:items-center"
    >
      {video.thumbnail ? <span className="relative block aspect-video w-full overflow-hidden rounded-xl bg-academy-charcoal sm:w-44"><Image src={video.thumbnail} alt="" fill sizes="(min-width:640px) 176px, 100vw" className="object-cover"/><span className="absolute inset-0 grid place-items-center bg-black/20"><PlayCircle size={36} className="text-white" aria-hidden="true"/></span></span> :
      <span className="grid size-14 place-items-center rounded-xl bg-academy-charcoal text-academy-accent"><PlayCircle size={28} aria-hidden="true"/></span>}
      <span>
        <span className="block text-xs font-semibold text-academy-muted">
          {video.category} · {video.level}
        </span>
        <span className="mt-1 block font-display text-xl font-semibold leading-tight text-academy-foreground transition group-hover:text-academy-accent md:text-2xl">
          {video.title}
        </span>
        <span className="mt-2 block text-sm font-medium leading-6 text-academy-mist">{truncateText(video.description, 150)}</span>
      </span>
    </Link>
  );
}
