import type { AcademyEvent, Announcement } from "@/lib/types";

const timeZone = "America/Los_Angeles";

export function pacificDateKey(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(now);
}

function dateKey(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);

  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(date);
}

export function isAnnouncementPublishedToday(announcement: Announcement) {
  return dateKey(announcement.publishedAt) === pacificDateKey();
}

export function getTodayAnnouncements(announcements: Announcement[]) {
  return announcements.filter(isAnnouncementPublishedToday);
}

export function getUpcomingEvents(events: AcademyEvent[], now = new Date()) {
  const today = pacificDateKey(now);
  return events.filter(event => (event.endDate || event.startDate) >= today);
}

export function isWithinNextWeek(dateValue: string, now = new Date()) {
  const today = pacificDateKey(now);
  const end = new Date(`${today}T12:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 7);
  return dateValue >= today && dateValue <= end.toISOString().slice(0,10);
}
