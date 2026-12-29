import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/badge";
import {announcementHref} from "@/lib/announcement-display";
import type { Announcement } from "@/lib/types";

function excerpt(value: string) {
  return value.length > 132 ? `${value.slice(0, 129).trim()}...` : value;
}

export function UrgentNoticeTicker({ announcements }: { announcements: Announcement[] }) {
  if (!announcements.length) return null;

  const primary = announcements[0];
  const extraCount = announcements.length - 1;
  const showCta = primary.showCta ?? Boolean(primary.ctaLabel && primary.ctaUrl);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-2 md:px-8">
      <div className="flex flex-col gap-3 rounded-xl border border-academy-citrus/25 bg-academy-panel p-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[.68rem] font-black uppercase tracking-[.22em] text-academy-accent">Today&apos;s Notice</p>
            <Badge tone={primary.category === "Closure" ? "red" : "amber"} className="px-2 py-0.5 text-[10px] tracking-[.12em]">{primary.category}</Badge>
            {extraCount > 0 && <Badge className="hidden px-2 py-0.5 text-[10px] tracking-[.12em] sm:inline-flex">{extraCount + 1} notices</Badge>}
          </div>
          <p className="mt-1 font-display text-lg font-semibold leading-tight text-academy-foreground md:text-xl">
            {primary.title}
          </p>
          <p className="max-w-4xl text-sm font-medium leading-6 text-academy-mist md:line-clamp-none">
            {excerpt(primary.body)}
          </p>
        </div>
        <Link
          href={showCta && primary.ctaUrl ? primary.ctaUrl : announcementHref(primary.slug)}
          target={showCta && primary.ctaUrl ? "_blank" : undefined}
          rel={showCta && primary.ctaUrl ? "noreferrer" : undefined}
          className="tap-spring inline-flex min-h-11 self-start shrink-0 items-center gap-2 rounded-lg bg-academy-charcoal px-3 text-sm font-semibold text-academy-accent hover:text-academy-foreground"
        >
          {showCta && primary.ctaLabel ? primary.ctaLabel : "View Notices"}
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
