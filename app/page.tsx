import { EmptyState } from "@/components/empty-state";
import { HomeSection } from "@/components/home-section";
import { AnnouncementPreviewList, EventPreviewList, FeaturedVideoPreview } from "@/components/home-previews";
import { NextClassHome } from "@/components/next-class-home";
import { resolveDay } from "@/lib/day-plan";
import { UrgentNoticeTicker } from "@/components/urgent-notice-ticker";
import { getTodayAnnouncements, getUpcomingEvents } from "@/lib/content-filters";
import { getWeekSchedules,currentPacificMinutes } from "@/lib/schedule";
import { getAnnouncements, getEvents, getManualSiteStatus, getVideos } from "@/lib/sanity/queries";
import Link from "next/link";

export const revalidate = 30;

export default async function HomePage() {
  const now=new Date();
  const [statusResult,week,announcementsResult,eventsResult,videosResult]=await Promise.all([
    getManualSiteStatus().then(value=>({value,ok:true})).catch(()=>({value:null,ok:false})),
    getWeekSchedules(now),
    getAnnouncements().then(value=>({value,ok:true})).catch(()=>({value:[],ok:false})),
    getEvents(true).then(value=>({value,ok:true})).catch(()=>({value:[],ok:false})),
    getVideos().then(value=>({value,ok:true})).catch(()=>({value:[],ok:false}))
  ]);
  const status=statusResult.value,announcements=announcementsResult.value,events=eventsResult.value,videos=videosResult.value;
  const upcomingEvents = getUpcomingEvents(events);
  const todayAnnouncements = getTodayAnnouncements(announcements);
  const featuredVideo = videos.find((video) => video.isFeatured) || videos[0];
  const plans=week.map((day,index)=>resolveDay(day,events,index===0?status:null,!eventsResult.ok||index===0&&!statusResult.ok));
  const specialDates=plans.filter(plan=>plan.special&&!plan.events.length);

  return (
    <>
      <NextClassHome plans={plans} initialMinutes={currentPacificMinutes(now)} />
      <UrgentNoticeTicker announcements={todayAnnouncements} />
      <HomeSection
        id="important-dates"
        title="Coming up"
        actionHref="/events"
        actionLabel="Calendar"
        tone="dark"
      >
        {upcomingEvents.length > 0 ? (
          <EventPreviewList events={upcomingEvents.slice(0, 3)} />
        ) : specialDates.length ? <div className="space-y-2">{specialDates.slice(0,3).map(plan=><Link key={plan.day.dateKey} href={"/events?date="+plan.day.dateKey} className="tap-spring block rounded-xl border border-academy-citrus/30 bg-academy-panel p-4"><p className="text-xs font-semibold text-academy-citrus">{plan.day.dateLabel} · Special schedule</p><p className="mt-1 font-display text-lg font-semibold">{plan.items.map(item=>item.displayTitle+" · "+item.timeLabel).join(" / ")||plan.status?.title||"Check schedule"}</p></Link>)}</div> : (
          <EmptyState title={eventsResult.ok?"No schedule changes coming up":"Calendar updates unavailable"} message={eventsResult.ok?"Check Calendar for the next seven days of training.":"The regular timetable may still be available in Calendar."} />
        )}
      </HomeSection>
      <HomeSection
        title="From The Club"
        actionHref="/updates"
        actionLabel="All Updates"
        tone="warm"
      >
        {announcements.length > 0 ? (
          <AnnouncementPreviewList announcements={announcements.slice(0, 3)} />
        ) : (
          <EmptyState
            title={announcementsResult.ok?"No academy notes posted":"Updates temporarily unavailable"}
            message="Check back for news from The Club."
          />
        )}
      </HomeSection>
      {featuredVideo && (
        <HomeSection
          title="On the mat"
          actionHref="/videos"
          actionLabel="All Videos"
          tone="dark"
        >
          <FeaturedVideoPreview video={featuredVideo} />
        </HomeSection>
      )}
    </>
  );
}
