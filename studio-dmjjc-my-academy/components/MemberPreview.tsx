import {useFormValue} from 'sanity'

type Doc={
 title?:string;description?:string;body?:string;category?:string;eventType?:string;startDate?:string;endDate?:string;
 scheduleImpact?:string;publishAt?:string;publishedAt?:string;scheduleForLater?:boolean;scheduleDate?:string;scheduleTime?:string;scheduleTimeZone?:string;
 sendPushAlert?:boolean;sendReminders?:boolean;isPinned?:boolean;dayOverrides?:Array<{date?:string;impact?:string;message?:string}>;
}
function pacific(value?:string){
 if(!value||!Number.isFinite(Date.parse(value)))return 'Immediately on publish'
 return new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',dateStyle:'medium',timeStyle:'short'}).format(new Date(value))+' Pacific'
}
function MemberPreview({calendar}:{calendar:boolean}){
 const doc=(useFormValue([])||{}) as Doc
 const impact=doc.scheduleImpact==='closed'?'No regular classes':doc.scheduleImpact==='modified'?'Modified schedule':doc.scheduleImpact==='regular'?'Regular classes':'Review legacy schedule impact'
 const publish=calendar?pacific(doc.publishAt):doc.scheduleForLater?[doc.scheduleDate,doc.scheduleTime,doc.scheduleTimeZone==='Pacific/Honolulu'?'Hawaii':'Pacific'].filter(Boolean).join(' · '):pacific(doc.publishedAt)
 return <div style={{display:'grid',gap:12,fontFamily:'system-ui'}}>
   <p style={{fontSize:12,opacity:.75,margin:0}}>Preview of your entry. This is read-only; no content or notification is sent here.</p>
   <div style={{background:'#393C46',color:'#F8FBFD',padding:16,borderRadius:12,display:'grid',gap:10}}>
       <div style={{color:'#63D2FF',fontSize:12,fontWeight:600}}>{calendar?[doc.startDate,doc.endDate&&doc.endDate!==doc.startDate?doc.endDate:undefined,doc.eventType].filter(Boolean).join(' · '):(doc.category||'Club news')+(doc.isPinned?' · Pinned':'')}</div>
       <h3 style={{color:'#F8FBFD',margin:0,fontSize:20}}>{doc.title||'Your title'}</h3>
       {calendar&&<div style={{color:doc.scheduleImpact==='closed'?'#FCA5A5':doc.scheduleImpact==='modified'?'#D9FF32':'#F8FBFD',fontSize:13}}>{impact}</div>}
       <p style={{color:'#BFC2CC',whiteSpace:'pre-wrap',margin:0,fontSize:14,lineHeight:1.6}}>{(calendar?doc.description:doc.body)||'Your message appears here.'}</p>
       {calendar&&doc.dayOverrides?.map((day,index)=><div key={index} style={{color:'#D9FF32',fontSize:12}}>{day.date}: {day.impact} {day.message?'- '+day.message:''}</div>)}
   </div>
   <div style={{border:'1px solid currentColor',borderRadius:8,padding:12,fontSize:13,display:'grid',gap:8}}>
     <div><strong>Visible:</strong> {publish||'Choose a date and time'}</div>
     <div><strong>Push alert:</strong> {doc.sendPushAlert?'Requested at publication':calendar&&doc.scheduleImpact==null?'Legacy rules may apply':'Not requested'}</div>
     {calendar&&<div><strong>Reminders:</strong> {doc.sendReminders?'Day before and morning of event':doc.scheduleImpact==null?'Legacy rules may apply':'Not requested'}</div>}
   </div>
 </div>
}
export function CalendarMemberPreview(){return <MemberPreview calendar/>}
export function AnnouncementMemberPreview(){return <MemberPreview calendar={false}/>}
