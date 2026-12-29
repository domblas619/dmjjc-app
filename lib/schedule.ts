export type ScheduleCalendarKey = "adult-gi" | "toddlers" | "kids" | "teens" | "open-mat";

export type TodayScheduleItem = {
  id: string;
  title: string;
  displayTitle: string;
  calendar: ScheduleCalendarKey;
  startLabel: string;
  endLabel: string;
  timeLabel: string;
  location?: string;
  startMinutes: number;
  endMinutes: number;
  isRecurring?: boolean;
};

export type TodayScheduleNotice = {
  id: string;
  title: string;
  type: "Event" | "Closure";
  dateLabel: string;
  description?: string;
};

export type TodaySchedule = {
  dateLabel: string;
  dateKey: string;
  items: TodayScheduleItem[];
  notices: TodayScheduleNotice[];
  hasClosure: boolean;
  sourceUrl: string;
  feedStatus?: "complete" | "partial" | "unavailable";
  closureFeedAvailable?: boolean;
};

const scheduleSourceUrl = "https://www.delmarjiujitsuclub.com/schedule";
const timeZone = "America/Los_Angeles";

const classCalendars: Record<ScheduleCalendarKey, string> = {
  "adult-gi":
    "https://calendar.google.com/calendar/ical/8d9a4f664cc0ae5423507f17105412fdc8c16fefb37af6832fa864670e44c8b3%40group.calendar.google.com/public/basic.ics",
  toddlers:
    "https://calendar.google.com/calendar/ical/b176c1f5b8c3877de0ad55da0305bf94a4a35b230a00dba28e2e2d00f9151c36%40group.calendar.google.com/public/basic.ics",
  kids:
    "https://calendar.google.com/calendar/ical/ebbafc92da0fd201b6a5b63c250ebb1e20ffb34eb23f4a980d3b49534c570c85%40group.calendar.google.com/public/basic.ics",
  teens:
    "https://calendar.google.com/calendar/ical/f220ac1d8fc4bbd6da4936034043be2259a9626445d8f2043eaa9ad150b12820%40group.calendar.google.com/public/basic.ics",
  "open-mat":
    "https://calendar.google.com/calendar/ical/db1b7ab9064fd44c153ac31971978383ee17326a7318de7d17dcaba5949a80a3%40group.calendar.google.com/public/basic.ics"
};

const noticeCalendars = {
  events:
    "https://calendar.google.com/calendar/ical/4806487a7f37c42da892f8ebb53debd446007ed82b58f710c5e2ec5e7e307318%40group.calendar.google.com/public/basic.ics",
  closures:
    "https://calendar.google.com/calendar/ical/a587db7d41146019075f7a1ca7ad77dce30efd38bd0c748be913c7761a0685e8%40group.calendar.google.com/public/basic.ics"
};

const dayCodes = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"] as const;

type ParsedEvent = {
  uid?: string;
  summary?: string;
  description?: string;
  location?: string;
  dtstart?: string;
  dtend?: string;
  rrule?: string;
  exdates: string[];
  recurrenceId?: string;
  status?: string;
};

type IcsProperty = {
  name: string;
  value: string;
};

function todayParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    weekday: "short"
  }).formatToParts(now);
  const getPart = (type: string) => parts.find((part) => part.type === type)?.value || "";
  const dateKey = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
  const date = new Date(`${dateKey}T12:00:00Z`);
  const currentMinutes = Number(getPart("hour")) * 60 + Number(getPart("minute"));

  return {
    dateKey,
    dayCode: dayCodes[date.getUTCDay()],
    currentMinutes,
    dateLabel: new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "long",
      month: "long",
      day: "numeric"
    }).format(now)
  };
}

function unfoldIcs(value: string) {
  return value.replace(/\r?\n[ \t]/g, "");
}

function parseProperty(line: string): IcsProperty {
  const separatorIndex = line.indexOf(":");
  const rawName = separatorIndex >= 0 ? line.slice(0, separatorIndex) : line;
  const value = separatorIndex >= 0 ? line.slice(separatorIndex + 1) : "";

  return {
    name: rawName.split(";")[0].toUpperCase(),
    value: decodeIcsText(value)
  };
}

function decodeIcsText(value: string) {
  return value
    .replace(/\\n/g, " ")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\")
    .trim();
}

function parseIcsEvents(ics: string): ParsedEvent[] {
  const lines = unfoldIcs(ics).split(/\r?\n/);
  const events: ParsedEvent[] = [];
  let current: ParsedEvent | null = null;

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") {
      current = { exdates: [] };
      continue;
    }

    if (line === "END:VEVENT") {
      if (current) {
        events.push(current);
      }
      current = null;
      continue;
    }

    if (!current) {
      continue;
    }

    const property = parseProperty(line);

    if (property.name === "UID") current.uid = property.value;
    if (property.name === "SUMMARY") current.summary = property.value;
    if (property.name === "DESCRIPTION") current.description = property.value;
    if (property.name === "LOCATION") current.location = property.value;
    if (property.name === "DTSTART") current.dtstart = property.value;
    if (property.name === "DTEND") current.dtend = property.value;
    if (property.name === "RRULE") current.rrule = property.value;
    if (property.name === "EXDATE") current.exdates.push(...property.value.split(","));
    if (property.name === "RECURRENCE-ID") current.recurrenceId = property.value;
    if (property.name === "STATUS") current.status = property.value.toUpperCase();
  }

  return events;
}

function dateKeyFromIcs(value?: string) {
  if (!value) return "";

  if (/^\d{8}$/.test(value)) {
    return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
  }

  if (/^\d{8}T/.test(value)) {
    if (value.endsWith("Z")) {
      const date = new Date(
        `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}T${value.slice(9, 11)}:${value.slice(11, 13)}:${value.slice(13, 15)}Z`
      );

      return new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).format(date);
    }

    return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(date);
}

function minutesFromIcs(value?: string) {
  if (!value || !/^\d{8}T\d{6}/.test(value)) return 0;

  if (value.endsWith("Z")) {
    const date = new Date(
      `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}T${value.slice(9, 11)}:${value.slice(11, 13)}:${value.slice(13, 15)}Z`
    );
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(date);
    const hour = Number(parts.find((part) => part.type === "hour")?.value);
    const minute = Number(parts.find((part) => part.type === "minute")?.value);

    return hour * 60 + minute;
  }

  return Number(value.slice(9, 11)) * 60 + Number(value.slice(11, 13));
}

function timeLabelFromMinutes(minutes: number) {
  const date = new Date(Date.UTC(2020, 0, 1, Math.floor(minutes / 60), minutes % 60));

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: minutes % 60 === 0 ? undefined : "2-digit",
    timeZone: "UTC"
  }).format(date);
}

function timeRangeLabel(startMinutes: number, endMinutes: number) {
  const format = (minutes: number) => {
    const date = new Date(Date.UTC(2020, 0, 1, Math.floor(minutes / 60), minutes % 60));

    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC"
    }).format(date);
  };
  const start = format(startMinutes);
  const end = format(endMinutes);
  const startIsAm = start.toLowerCase().endsWith("am");
  const startIsPm = start.toLowerCase().endsWith("pm");
  const endIsAm = end.toLowerCase().endsWith("am");
  const endIsPm = end.toLowerCase().endsWith("pm");

  if ((startIsAm && endIsAm) || (startIsPm && endIsPm)) {
    return `${start.replace(/\s?(AM|PM)/i, "")}-${end}`;
  }

  return `${start}-${end}`;
}

function classDisplayTitle(title: string) {
  return title
    .replace(/\((\d+)-(\d+)yo\)/gi, "— Ages $1–$2")
    .replace(/\((\d+)yo\+\)/gi, "— Ages $1+")
    .replace(/\s+—\s+/g, " — ")
    .trim();
}

function scheduleItemKey(item: TodayScheduleItem) {
  return [
    item.startMinutes,
    item.endMinutes,
    item.displayTitle.toLowerCase().replace(/\s+/g, " ").trim()
  ].join("|");
}

function uniqueScheduleItems(items: TodayScheduleItem[]) {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = scheduleItemKey(item);

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

export function happensToday(
  event: ParsedEvent,
  dateKey: string,
  dayCode: string,
  overriddenOccurrences = new Set<string>()
) {
  if (event.status === "CANCELLED") return false;

  const startKey = dateKeyFromIcs(event.dtstart);

  if (event.rrule?.includes("FREQ=WEEKLY")) {
    const startDay = dayCodes[new Date(`${startKey}T12:00:00Z`).getUTCDay()];
    const byDay = event.rrule.match(/BYDAY=([^;]+)/)?.[1]?.split(",") || [startDay];
    // RFC 5545 weekly recurrence defaults to DTSTART's weekday when BYDAY is absent.
    const weekStart = (key: string) => {
      const day = new Date(`${key}T00:00:00Z`);
      const weekStarts = event.rrule?.match(/WKST=([^;]+)/)?.[1] || "MO";
      const index = dayCodes.indexOf(weekStarts as (typeof dayCodes)[number]);
      day.setUTCDate(day.getUTCDate() - (day.getUTCDay() - (index < 0 ? 1 : index) + 7) % 7);
      return day.getTime();
    };
    const interval = Math.max(1, Number(event.rrule.match(/INTERVAL=(\d+)/)?.[1] || 1));
    const weeks = Math.round((weekStart(dateKey) - weekStart(startKey)) / 604800000);
    const count = Number(event.rrule.match(/COUNT=(\d+)/)?.[1] || 0);
    let withinCount = true;
    if (count > 0 && startKey <= dateKey) {
      let occurrences = 0;
      const date = new Date(`${startKey}T00:00:00Z`);
      const end = new Date(`${dateKey}T00:00:00Z`);
      while (date <= end && occurrences <= count) {
        const key = date.toISOString().slice(0, 10);
        if (byDay.includes(dayCodes[date.getUTCDay()]) &&
            Math.round((weekStart(key) - weekStart(startKey)) / 604800000) % interval === 0) {
          occurrences++;
        }
        date.setUTCDate(date.getUTCDate() + 1);
      }
      withinCount = occurrences <= count;
    }
    const until = event.rrule.match(/UNTIL=([^;]+)/)?.[1];
    const untilKey = dateKeyFromIcs(until);
    const isExcluded = event.exdates.some((value) => dateKeyFromIcs(value) === dateKey);
    const isOverridden = Boolean(event.uid && overriddenOccurrences.has(`${event.uid}|${dateKey}`));

    return (
      startKey <= dateKey &&
      (!untilKey || dateKey <= untilKey) &&
      byDay.includes(dayCode) &&
      weeks >= 0 && weeks % interval === 0 && withinCount &&
      !isExcluded &&
      !isOverridden
    );
  }

  const endKey = dateKeyFromIcs(event.dtend);

  return startKey === dateKey || Boolean(endKey && startKey <= dateKey && dateKey < endKey);
}

function overriddenOccurrenceKeys(events: ParsedEvent[]) {
  return new Set(
    events.flatMap((event) => {
      const recurrenceKey = dateKeyFromIcs(event.recurrenceId);
      return event.uid && recurrenceKey ? [`${event.uid}|${recurrenceKey}`] : [];
    })
  );
}

async function fetchIcs(url: string) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(7000),
    next: { revalidate: 300 }
  });

  if (!response.ok) {
    throw new Error(`Unable to load schedule calendar: ${response.status}`);
  }

  return response.text();
}

async function getCalendarEvents(url: string) {
  try {
    const ics = await fetchIcs(url);
    if (!ics.includes("BEGIN:VCALENDAR")) throw new Error("Invalid calendar feed");
    return { events: parseIcsEvents(ics), available: true };
  } catch {
    return { events: [] as ParsedEvent[], available: false };
  }
}

async function loadScheduleFeeds() {
  const [classResults, eventResult, closureResult] = await Promise.all([
    Promise.all(
      Object.entries(classCalendars).map(async ([calendar, url]) => ({
        calendar: calendar as ScheduleCalendarKey,
        ...(await getCalendarEvents(url))
      }))
    ),
    getCalendarEvents(noticeCalendars.events),
    getCalendarEvents(noticeCalendars.closures)
  ]);
  return {classResults,eventResult,closureResult};
}
type ScheduleFeeds=Awaited<ReturnType<typeof loadScheduleFeeds>>;

function buildDaySchedule(today: ReturnType<typeof todayParts>, feeds:ScheduleFeeds, remainingOnly:boolean): TodaySchedule {
  const {classResults,eventResult,closureResult}=feeds;
  const eventNotices = eventResult.events, closureNotices = closureResult.events;
  const availableCount = classResults.filter(result=>result.available).length;
  const feedStatus = availableCount === classResults.length && eventResult.available && closureResult.available ? "complete" : availableCount === 0 ? "unavailable" : "partial";
  const eventNoticeOverrides = overriddenOccurrenceKeys(eventNotices);
  const closureNoticeOverrides = overriddenOccurrenceKeys(closureNotices);

  const closureItems = closureNotices
    .filter((event) => happensToday(event, today.dateKey, today.dayCode, closureNoticeOverrides))
    .map((event) => ({
      id: event.uid || event.summary || "closure",
      title: event.summary || "Academy Closure",
      type: "Closure" as const,
      dateLabel: today.dateLabel,
      description: event.description
    }));

  const hasClosure = closureItems.length > 0;

  const classItems = classResults
    .flatMap(({ calendar, events }) => {
      const overrides = overriddenOccurrenceKeys(events);

      return events
        .filter((event) =>
          happensToday(event, today.dateKey, today.dayCode, overrides)
        )
        .map((event) => {
          const startMinutes = minutesFromIcs(event.dtstart);
          const endMinutes = minutesFromIcs(event.dtend);

          return {
            id: `${calendar}-${event.uid || event.summary || startMinutes}`,
            title: event.summary || "Class",
            displayTitle: classDisplayTitle(event.summary || "Class"),
            calendar,
            startLabel: timeLabelFromMinutes(startMinutes),
            endLabel: timeLabelFromMinutes(endMinutes),
            timeLabel: timeRangeLabel(startMinutes, endMinutes),
            location: event.location,
            startMinutes,
            endMinutes,
            isRecurring: Boolean(event.rrule)
          };
        });
    })
    .filter((item) => !remainingOnly || item.endMinutes > today.currentMinutes);

  const items = hasClosure
    ? []
    : uniqueScheduleItems(classItems).sort(
        (a, b) => a.startMinutes - b.startMinutes || a.title.localeCompare(b.title)
      );

  const notices = [
    ...eventNotices
      .filter((event) => happensToday(event, today.dateKey, today.dayCode, eventNoticeOverrides))
      .map((event) => ({
        id: event.uid || event.summary || "event",
        title: event.summary || "Academy Event",
        type: "Event" as const,
        dateLabel: today.dateLabel,
        description: event.description
      })),
    ...closureItems
  ];

  return {
    dateLabel: today.dateLabel,
    dateKey: today.dateKey,
    items,
    notices,
    hasClosure,
    sourceUrl: scheduleSourceUrl,
    feedStatus,
    closureFeedAvailable: closureResult.available
  };
}

export async function getTodaySchedule(now = new Date()): Promise<TodaySchedule> {
  return buildDaySchedule(todayParts(now),await loadScheduleFeeds(),true);
}

// Resolve all seven feeds once per request, not once per day. The same
// schedule source, recurrence parser and exception rules serve Home and Calendar.
export async function getWeekSchedules(now = new Date()): Promise<TodaySchedule[]> {
  const today=todayParts(now), feeds=await loadScheduleFeeds();
  return Array.from({length:7},(_,index)=>{
    const day=new Date(`${today.dateKey}T12:00:00Z`);
    day.setUTCDate(day.getUTCDate()+index);
    return buildDaySchedule(index===0?today:todayParts(day),feeds,false);
  });
}

export function currentPacificMinutes(now = new Date()) { return todayParts(now).currentMinutes; }
