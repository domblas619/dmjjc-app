import Image from "next/image";
import Link from "next/link";
import { CalendarDays, CalendarPlus, ExternalLink, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/badge";
import { ImageLightbox } from "@/components/image-lightbox";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { calendarImpactLabel } from "@/lib/calendar-status";
import type { AcademyEvent } from "@/lib/types";



export function EventCard({ event }: { event: AcademyEvent }) {
  const impact = calendarImpactLabel(event);
  const date = new Date(`${event.startDate}T12:00:00`);
  const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(date);
  const day = new Intl.DateTimeFormat("en-US", { day: "2-digit" }).format(date);
  const showEndDate = Boolean(event.endDate && event.endDate !== event.startDate);
  const showCta = event.showCta ?? Boolean(event.ctaUrl || event.registrationUrl);
  const ctaUrl = showCta ? event.ctaUrl || event.registrationUrl : undefined;
  const ctaLabel = event.ctaLabel || "Details / RSVP";

  return (
    <article className={cn("grid min-w-0 grid-cols-[64px_minmax(0,1fr)] gap-3 rounded-2xl border p-3 transition hover:border-academy-blue/70 sm:grid-cols-[5rem_minmax(0,1fr)] sm:p-4", impact ? "border-academy-citrus/25 bg-academy-panel" : "border-academy-line/10 bg-academy-panel")}>
      <div className="flex size-16 shrink-0 flex-col sm:size-20 items-center justify-center rounded-xl border border-academy-line/10 bg-academy-card/[.045] text-center">
        <span className="text-xs font-black uppercase tracking-[.18em] text-academy-accent">{month}</span>
        <span className="font-display text-3xl font-semibold leading-none sm:text-4xl text-academy-foreground">{day}</span>
      </div>
      <div>
        {event.image && (
          <div className="mb-5 max-w-lg">
            <ImageLightbox src={event.image} alt={event.title}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-academy-line/10 bg-academy-charcoal">
                <Image src={event.image} alt="" fill sizes="(min-width: 768px) 32rem, 100vw" className="object-contain" />
              </div>
            </ImageLightbox>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={impact ? "amber" : "blue"}>{event.eventType}</Badge>
          {impact && <Badge tone="amber">{impact}</Badge>}{event.statusBadge && event.statusBadge!==impact && <Badge tone="neutral">{event.statusBadge}</Badge>}
        </div>
        <h3 className="mt-4 font-display text-2xl font-semibold leading-tight text-academy-foreground sm:text-3xl">{event.title}</h3>
        <a href={"/api/calendar?event="+encodeURIComponent(event.slug)} download="dmjjc-calendar.ics" className="tap-spring mt-3 min-h-11 inline-flex items-center gap-2 text-sm font-semibold text-academy-accent"><CalendarPlus size={17} aria-hidden="true"/>Save date</a>
        <div className="mt-4 space-y-2 text-sm font-medium text-academy-muted">
          <p className="flex items-center gap-2">
            <CalendarDays size={17} className="text-academy-accent" aria-hidden="true" />
            {formatDate(event.startDate)}
            {showEndDate ? ` - ${formatDate(event.endDate as string)}` : ""}
            {event.time ? `, ${event.time}` : ""}
          </p>
          <p className="flex items-center gap-2">
            <MapPin size={17} className="text-academy-accent" aria-hidden="true" />
            {event.location}
          </p>
          {event.audience && (
            <p className="flex items-center gap-2">
              <Users size={17} className="text-academy-accent" aria-hidden="true" />
              {event.audience}
            </p>
          )}
        </div>
        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-academy-mist">{event.description}</p>
        {!!event.dayOverrides?.length && <div className="mt-3 divide-y divide-white/10 rounded-lg bg-academy-charcoal p-3">
          {event.dayOverrides.map(day=><div key={day.date} className="py-2 first:pt-0 last:pb-0">
            <p className="text-xs font-semibold text-academy-accent">{formatDate(day.date)} · {day.impact==="closed"?"No regular classes":day.impact==="modified"?"Modified classes":"Regular classes"}</p>
            {day.message&&<p className="mt-1 whitespace-pre-line text-sm leading-5 text-academy-mist">{day.message}</p>}
          </div>)}
        </div>}
        {ctaUrl && (
          <Link
            href={ctaUrl}
            target="_blank"
            rel="noreferrer"
            className="tap-spring mt-5 inline-flex items-center gap-2 border-b border-academy-blue pb-1 text-sm font-black uppercase tracking-[.14em] text-academy-accent hover:text-academy-foreground"
          >
            {ctaLabel}
            <ExternalLink size={15} aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}
