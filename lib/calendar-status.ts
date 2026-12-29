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


// Legacy Calendar records have no publishAt and remain visible immediately.
export function isCalendarPublished(event: {publishAt?:unknown}, now = new Date()) {
  return event.publishAt == null || (typeof event.publishAt === "string" && Number.isFinite(Date.parse(event.publishAt)) && Date.parse(event.publishAt) <= now.getTime());
}

export function isScheduledCalendarAlertDue(event:{publishAt?:unknown;sendPushAlert?:unknown;startDate?:unknown;endDate?:unknown}, now=new Date()) {
  if(event.sendPushAlert!==true || typeof event.publishAt!=="string" || !isCalendarPublished(event,now))return false;
  const today=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
  const end=event.endDate||event.startDate;
  return typeof end==="string" && end>=today && Date.parse(event.publishAt) > now.getTime()-24*60*60*1000;
}

export function calendarAlertCategory(event:{scheduleImpact?:unknown;eventType?:unknown;dayOverrides?:unknown}):"urgent"|"general" {
  if(Array.isArray(event.dayOverrides)&&event.dayOverrides.some(day=>day?.impact==="closed"||day?.impact==="modified"))return "urgent";
  if(event.scheduleImpact!=null)return event.scheduleImpact==="closed"||event.scheduleImpact==="modified"?"urgent":"general";
  return ["Closure","Holiday","Special Schedule"].includes(String(event.eventType))?"urgent":"general";
}
