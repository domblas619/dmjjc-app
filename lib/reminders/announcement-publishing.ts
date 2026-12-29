import { urgentClient, hasSanityConfig } from "@/lib/sanity/client";
import { dispatchPushJob } from "@/lib/push/jobs";
import { maySendAnnouncement } from "@/lib/push/job-state";
import { announcementPublishDate } from "@/lib/announcement-schedule";
import type { Announcement } from "@/lib/types";

const schedulerLaunch = "2026-07-03T00:00:00-10:00";
type ScheduledAnnouncement = Pick<Announcement,"title"|"body"|"category"|"publishedAt"|"scheduleForLater"|"scheduleDate"|"scheduleTime"|"scheduleTimeZone"|"expiresAt"> & {
  _id:string;sendPushAlert?:boolean;
};

export function announcementReminderId(announcementId: string, effectivePublishDate: Date) {
  return `announcement-publish:${announcementId}:${effectivePublishDate.toISOString()}`;
}

async function getDueAnnouncements() {
  if (!hasSanityConfig) return [];
  return urgentClient.fetch<ScheduledAnnouncement[]>(
    `*[_type=="announcement" && sendPushAlert==true]{_id,title,body,category,publishedAt,scheduleForLater,scheduleDate,scheduleTime,scheduleTimeZone,expiresAt,sendPushAlert}`,
    {}, {cache:"no-store"}
  );
}
export async function sendDueAnnouncementAlerts(date = new Date()) {
  const schedulerStart = new Date(schedulerLaunch), catchUpAfter = new Date(date.getTime() - 24*60*60*1000);
  const announcements=(await getDueAnnouncements()).flatMap(announcement=>{
    try {
      const effectivePublishDate=announcementPublishDate(announcement);
      if (!Number.isFinite(effectivePublishDate.getTime()) || effectivePublishDate<schedulerStart ||
          effectivePublishDate<=catchUpAfter || !maySendAnnouncement({...announcement,publishedAt:effectivePublishDate.toISOString()},date)) return [];
      return [{...announcement,effectivePublishDate}];
    } catch {return [];}
  }).sort((a,b)=>a.effectivePublishDate.getTime()-b.effectivePublishDate.getTime());
  let sent=0,failed=0,alreadySent=0;
  const results=[];
  for(const announcement of announcements){
    const result=await dispatchPushJob(announcementReminderId(announcement._id,announcement.effectivePublishDate),{
      title:announcement.title||"Academy Update",body:announcement.body||"There is a new important academy update.",
      url:"/updates",tag:`announcement-${announcement._id}`,category:["Schedule","Closure"].includes(announcement.category)?"urgent":"general"
    });
    sent+=result.sent;failed+=result.failed;if(result.skipped)alreadySent++;
    results.push({announcement:announcement.title,...result});
  }
  return {ok:true,matched:announcements.length,alreadySent,sent,failed,results};
}
