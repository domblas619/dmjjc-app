import {scheduledDateToUtc} from "./announcement-schedule";
const escapeText=(value:string)=>value.replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
const dateValue=(date:string)=>date.replaceAll("-","");
const nextDate=(date:string)=>{const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)};
const timeValue=(date:string,minutes:number)=>scheduledDateToUtc(date,String(Math.floor(minutes/60)).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0"),"America/Los_Angeles").toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
export function calendarFile(entry:{id:string;title:string;date:string;endDate?:string;startMinutes?:number;endMinutes?:number;description?:string;location?:string},now=new Date()){
 const timed=entry.startMinutes!=null&&entry.endMinutes!=null&&entry.endMinutes>entry.startMinutes;
 const times=timed?[
   "DTSTART:"+timeValue(entry.date,entry.startMinutes!),
   "DTEND:"+timeValue(entry.date,entry.endMinutes!)
 ]:["DTSTART;VALUE=DATE:"+dateValue(entry.date),"DTEND;VALUE=DATE:"+dateValue(nextDate(entry.endDate||entry.date))];
 return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//DMJJC Community App//Calendar//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT",
   "UID:"+escapeText(entry.id.replace(/[\r\n]/g,""))+"@delmarjiujitsuclub.com",
   "DTSTAMP:"+now.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z"),...times,
   "SUMMARY:"+escapeText(entry.title),"DESCRIPTION:"+escapeText(entry.description||"Schedule subject to change. Check the DMJJC Community App."),"LOCATION:"+escapeText(entry.location||"Del Mar Jiu-Jitsu Club"),
   "END:VEVENT","END:VCALENDAR",""].join("\r\n");
}
