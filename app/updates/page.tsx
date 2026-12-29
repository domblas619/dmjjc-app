import type {Metadata} from "next";
import {AnnouncementFeed} from "@/components/announcement-feed";
import {PageSection} from "@/components/page-section";
import {getAnnouncements} from "@/lib/sanity/queries";

export const metadata:Metadata={title:"Updates"};
export const revalidate=60;
export default async function UpdatesPage(){
 const announcements=await getAnnouncements();
 return <PageSection title="From The Club" description="Club news, newsletters and member stories."><AnnouncementFeed announcements={announcements} nowIso={new Date().toISOString()}/></PageSection>;
}
