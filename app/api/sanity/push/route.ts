import { NextResponse } from "next/server";
import { dispatchPushJob } from "@/lib/push/jobs";
import { maySendAnnouncement } from "@/lib/push/job-state";
import { announcementReminderId } from "@/lib/reminders/announcement-publishing";
import { urgentClient, hasSanityConfig } from "@/lib/sanity/client";
import { calendarPublishAlert, isCalendarPublished, calendarAlertCategory } from "@/lib/calendar-status";
import type { PushPayload } from "@/lib/push/types";

export const runtime = "nodejs";
const urgentStatusTypes = new Set(["Closed","Modified Schedule","Event Day","Holiday Closure"]);
const skip=(reason:string)=>NextResponse.json({ok:true,skipped:true,reason});
function getAuthSecret(request: Request) {
  const authorization=request.headers.get("authorization");
  return authorization?.startsWith("Bearer ") ? authorization.slice(7) : request.headers.get("x-push-secret");
}
export async function POST(request: Request) {
  const secret=process.env.PUSH_WEBHOOK_SECRET;
  if (!secret || getAuthSecret(request)!==secret) return NextResponse.json({ok:false,message:"Unauthorized."},{status:401});
  const body=await request.json().catch(()=>null);
  if (!body || typeof body!=="object") return NextResponse.json({ok:false,message:"Invalid webhook payload."},{status:400});
  if(!hasSanityConfig || typeof body._id!=="string" || body._id.startsWith("drafts.") || body._id.startsWith("versions.")) return skip("No published document.");
  const type=body._type;
  if(!["announcement","event","siteStatus"].includes(type)) return skip("Document is not a push type.");
  // Read the actual published record, not a possibly stale webhook projection.
  const doc=await urgentClient.fetch<Record<string,unknown>|null>(
    `*[_id==$id && _type==$type][0]{_id,_type,title,body,description,message,category,statusType,updatedAt,expiresAt,publishedAt,scheduleForLater,sendPushAlert,eventType,scheduleImpact,startDate,endDate,publishAt,dayOverrides[]{impact}}`,
    {id:body._id,type},{cache:"no-store"}
  );
  if(!doc) return skip("Document no longer published.");
  const now=new Date();
  let payload:PushPayload, dedupeId:string;
  if(type==="announcement"){
    if(doc.scheduleForLater===true) return skip("Scheduled announcement deferred to publishing scheduler.");
    if(!maySendAnnouncement(doc,now)) return skip("Announcement is not explicitly opted into an active alert.");
    const publishDate=new Date(String(doc.publishedAt));
    if(publishDate.getTime()<now.getTime()-24*60*60*1000) return skip("Announcement is older than catch-up window.");
    dedupeId=announcementReminderId(String(doc._id),publishDate);
    payload={title:String(doc.title||"Academy Update"),body:String(doc.body||"There is a new important academy update."),url:"/updates",tag:`announcement-${doc._id}`,category:["Schedule","Closure"].includes(String(doc.category))?"urgent":"general"};
  }else if(type==="event"){
    if(!isCalendarPublished(doc,now)) return skip("Calendar publication scheduled for later.");
    if(!calendarPublishAlert(doc)) return skip("Calendar entry has no push alert selected.");
    const today=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
    if(String(doc.endDate||doc.startDate)<today) return skip("Calendar entry is over.");
    dedupeId=`calendar-publish:${doc._id}:${doc.startDate||"unscheduled"}`;
    payload={title:String(doc.title||"Important Date"),body:String(doc.description||"Check the latest event or closure details."),url:"/events",tag:`calendar-${doc._id}`,category:calendarAlertCategory(doc)};
  }else{
    if(!(doc.sendPushAlert===true||urgentStatusTypes.has(String(doc.statusType)))) return skip("Status is not urgent.");
    if(typeof doc.updatedAt!=="string" || Date.parse(doc.updatedAt)>now.getTime() || (typeof doc.expiresAt==="string" && Date.parse(doc.expiresAt)<=now.getTime()) || Date.parse(doc.updatedAt)<now.getTime()-24*60*60*1000) return skip("Status is not current.");
    dedupeId=`status-publish:${doc._id}:${doc.updatedAt}`;
    payload={title:String(doc.title||"Academy Status Update"),body:String(doc.message||"Check the latest academy status before heading to class."),url:"/",tag:"site-status",category:"urgent"};
  }
  const result=await dispatchPushJob(dedupeId,payload);
  return NextResponse.json({ok:true,...result});
}
