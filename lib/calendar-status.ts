import type { AcademyEvent, SiteStatus, ScheduleImpact, DayScheduleOverride } from "./types";

type CalendarRecord = Pick<AcademyEvent, "title" | "eventType" | "startDate" | "endDate" | "description"> & {
  scheduleImpact?: ScheduleImpact;
  dayOverrides?: DayScheduleOverride[];
};

// The occasion and its operational impact are independent. Historical holiday
// records are ambiguous (some have open mat), so do not imply full closure.
export function classImpactForDate(event: CalendarRecord, date: string): ScheduleImpact | null {
  if (date < event.startDate || date > (event.endDate || event.startDate)) return null;
  const override = event.dayOverrides?.find(item => item.date === date);
  if (override) return override.impact;
  if (event.scheduleImpact) return event.scheduleImpact;
  if (event.eventType === "Closure") return "closed";
  if (event.eventType === "Holiday" || event.eventType === "Special Schedule") return "modified";
  return "regular";
}

export function calendarImpactLabel(event: CalendarRecord): string | null {
  const impact = classImpactForDate(event, event.startDate);
  if (event.dayOverrides?.some(override => override.impact !== classImpactForDate({...event,dayOverrides:undefined}, event.startDate))) return "Schedule varies by date";
  if (!event.scheduleImpact && event.eventType === "Holiday" && !event.dayOverrides?.length) return "Check holiday schedule";
  if (impact === "closed") return "No regular classes";
  if (impact === "modified") return "Modified classes";
  return null;
}

export function calendarStatusForDate(events: CalendarRecord[], date: string, updatedAt: string): SiteStatus | null {
  const relevant = events.flatMap(event => {
    const impact = classImpactForDate(event, date);
    return impact && impact !== "regular" ? [{event, impact}] : [];
  }).sort((a,b) => Number(b.impact === "closed") - Number(a.impact === "closed"));
  const selected = relevant[0];
  if (!selected) return null;
  const {event, impact} = selected;
  const dayMessage = event.dayOverrides?.find(override => override.date === date)?.message;
  return {
    title: event.title,
    statusType: impact === "closed" ? "Closed" : "Modified Schedule",
    message: dayMessage || event.description,
    updatedAt
  };
}


// Preserve the existing alert policy for documents created under the old schema.
// New calendar entries use explicit controls; category never implies notification.
export function calendarPublishAlert(event: {eventType?:unknown; scheduleImpact?:unknown; sendPushAlert?:unknown}): boolean {
  if (event.scheduleImpact !== undefined && event.scheduleImpact !== null) return event.sendPushAlert === true;
  return event.sendPushAlert === true || ["Closure","Holiday","Special Schedule"].includes(String(event.eventType));
}
export function calendarRemindersEnabled(event:{scheduleImpact?:unknown;sendReminders?:unknown}):boolean {
  return event.scheduleImpact === undefined || event.scheduleImpact === null || event.sendReminders === true;
}
