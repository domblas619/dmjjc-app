import Link from "next/link";
import { CalendarDays, AlertCircle, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/badge";
import type { TodaySchedule } from "@/lib/schedule";
import type { SiteStatus } from "@/lib/types";

const statusTone = { Open: "green", Closed: "red", "Modified Schedule": "amber", "Event Day": "blue", "Holiday Closure": "red" } as const;

export function TodayStatusBanner({ status, schedule }: { status: SiteStatus; schedule: TodaySchedule }) {
  const incomplete = status.isDefault && schedule.closureFeedAvailable === false;
  const regular = status.isDefault && !incomplete;
  const heading = incomplete ? "Check today’s schedule" : regular ? "Regular schedule" : status.title;
  return (
    <section className="mx-auto max-w-6xl px-4 pb-2 pt-5 md:px-8 md:pt-8">
      <div className="rounded-2xl border border-academy-line/10 bg-academy-panel p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-sm font-semibold text-academy-mist"><CalendarDays size={17} aria-hidden="true" className="text-academy-blue"/> {schedule.dateLabel}</p>
          <Badge tone={incomplete?"amber":statusTone[status.statusType]}>{incomplete?"Check schedule":regular?"Regular day":status.statusType}</Badge>
        </div>
        <h1 className="mt-3 font-display text-[1.85rem] font-semibold leading-[1.08] tracking-tight text-academy-foreground sm:text-4xl">{heading}</h1>
        {incomplete ? <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-academy-mist"><AlertCircle size={17} className="mt-0.5 shrink-0 text-academy-citrus"/>The closure calendar could not be verified. Please check the full schedule or contact The Club before heading in.</p> :
          !regular && <p className="mt-3 whitespace-pre-line text-sm leading-6 text-academy-foreground sm:text-base">{status.message}</p>}
        {!regular && <Link href={schedule.sourceUrl} target="_blank" rel="noreferrer" className="tap-spring mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg bg-academy-charcoal px-3 text-sm font-semibold text-academy-blue">Full schedule <ArrowUpRight size={16} aria-hidden="true"/></Link>}
      </div>
    </section>
  );
}
