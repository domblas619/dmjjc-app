import type {Announcement} from "@/lib/types";
export type UpdateTopic="News"|"Newsletter"|"Member Spotlight"|"Program Updates";
export const updateTopics:UpdateTopic[]=["News","Newsletter","Member Spotlight","Program Updates"];
export function updateTopic(announcement:Pick<Announcement,"category"|"title">):UpdateTopic{
 const c=announcement.category,t=announcement.title.toLowerCase();
 if(c==="Newsletter"||t.includes("newsletter"))return "Newsletter";
 if(c==="Member Spotlight"||t.includes("member spotlight"))return "Member Spotlight";
 if(["Kids Program","Adults Program","Program Updates","Schedule","Closure","Event"].includes(c))return "Program Updates";
 return "News";
}
export function announcementHref(slug:string){return "/updates/"+encodeURIComponent(slug)}
