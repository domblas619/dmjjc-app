"use client";

import { useState } from "react";
import { EventCard } from "@/components/event-card";
import { calendarImpactLabel } from "@/lib/calendar-status";
import type { AcademyEvent } from "@/lib/types";

const eventFilters = ["All", "Class changes", "Holiday", "Tournament", "In-House Event", "Seminar"] as const;
type EventFilter = typeof eventFilters[number];
const filterLabel = (filter:EventFilter) => filter==="In-House Event"?"Club events":filter==="Holiday"?"Holidays":filter==="Tournament"?"Tournaments":filter==="Seminar"?"Seminars":filter;

export function EventsBoard({ events }: { events: AcademyEvent[] }) {
  const [activeFilter, setActiveFilter] = useState<EventFilter>("All");

  const filteredEvents = activeFilter === "All" ? events : events.filter(event=>activeFilter==="Class changes"?!!calendarImpactLabel(event):event.eventType===activeFilter);
  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-2">
        {eventFilters.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={activeFilter===filter}
            onClick={() => setActiveFilter(filter)}
            className={`tap-spring min-h-11 shrink-0 rounded-xl border px-4 py-2.5 text-sm font-semibold ${
              activeFilter === filter
                ? "border-academy-blue bg-academy-blue text-[#05080c]"
                : "border-academy-line/15 bg-transparent text-academy-foreground hover:border-academy-blue hover:text-academy-accent"
            }`}
          >
            {filterLabel(filter)}
          </button>
        ))}
      </div>

      <p role="status" className="text-xs font-medium text-academy-mist">{filteredEvents.length} upcoming {filteredEvents.length===1?"date":"dates"}</p>
      {filteredEvents.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredEvents.map((event) => <EventCard key={event.slug} event={event} />)}
        </div>
      ) : (
        <div className="rounded-xl border border-academy-line/10 bg-academy-panel p-4">
          <p className="text-sm font-medium leading-6 text-academy-mist">No calendar entries match this filter.</p>
        </div>
      )}
    </div>
  );
}
