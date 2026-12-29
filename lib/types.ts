export type AnnouncementCategory =
  | "General"
  | "Schedule"
  | "Closure"
  | "Event"
  | "Kids Program"
  | "Adults Program"
  | "Newsletter"
  | "Member Spotlight"
  | "Program Updates";

export type EventType =
  | "Closure"
  | "Holiday"
  | "Tournament"
  | "In-House Event"
  | "Seminar"
  | "Special Schedule";

export type VideoCategory =
  | "Kids"
  | "Adults"
  | "Fundamentals"
  | "Drills"
  | "At-Home Training"
  | "No-Gi";

export type VideoLevel = "Beginner" | "Intermediate" | "Advanced" | "All Levels";

export type SiteStatusType =
  | "Open"
  | "Closed"
  | "Modified Schedule"
  | "Event Day"
  | "Holiday Closure";

export type Announcement = {
  title: string;
  slug: string;
  publishedAt: string;
  scheduleForLater?: boolean;
  scheduleDate?: string;
  scheduleTime?: string;
  scheduleTimeZone?: "America/Los_Angeles" | "Pacific/Honolulu";
  category: AnnouncementCategory;
  body: string;
  image?: string;
  isFeatured?: boolean;
  isPinned?: boolean;
  sendPushAlert?: boolean;
  expiresAt?: string;
  showCta?: boolean;
  ctaLabel?: string;
  ctaUrl?: string;
};

export type ScheduleImpact = "regular" | "modified" | "closed";
export type DayScheduleOverride = { date: string; impact: ScheduleImpact; message?: string };

export type AcademyEvent = {
  title: string;
  slug: string;
  startDate: string;
  endDate?: string;
  publishAt?: string;
  time?: string;
  location: string;
  eventType: EventType;
  scheduleImpact?: ScheduleImpact;
  sendReminders?: boolean;
  dayOverrides?: DayScheduleOverride[];
  description: string;
  image?: string;
  isFeatured?: boolean;
  statusBadge?: string;
  registrationUrl?: string;
  sendPushAlert?: boolean;
  showCta?: boolean;
  ctaLabel?: string;
  ctaUrl?: string;
  audience?: string;
};

export type Video = {
  title: string;
  slug: string;
  description: string;
  category: VideoCategory;
  level: VideoLevel;
  thumbnail?: string;
  duration?: string;
  instructor?: string;
  tags?: string[];
  videoUrl: string;
  isFeatured?: boolean;
  publishedAt: string;
  showCta?: boolean;
  ctaLabel?: string;
  ctaUrl?: string;
};

export type SiteStatus = {
  title: string;
  statusType: SiteStatusType;
  message: string;
  updatedAt: string;
  expiresAt?: string;
  sendPushAlert?: boolean;
  isDefault?: boolean;
};
