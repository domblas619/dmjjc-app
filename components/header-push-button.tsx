"use client";
import {useEffect,useRef,useState} from "react";
import {Bell,BellOff,X,CheckCircle2,Info} from "lucide-react";
import {OPEN_ALERTS_EVENT} from "@/lib/app-setup";
import type {AlertPreferences} from "@/lib/push/types";

const publicKey=process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const PREF_KEY="dmjjc-alert-preferences";
const defaults:AlertPreferences={urgent:true,general:true};
function toKey(value:string){
 const padding="=".repeat((4-value.length%4)%4);
 return Uint8Array.from(window.atob((value+padding).replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
}
async function registration(){
 if(!("serviceWorker" in navigator))return null;
 await navigator.serviceWorker.register("/sw.js");
 return navigator.serviceWorker.ready;
}
function getSavedPreferences(){
 try{const saved=JSON.parse(localStorage.getItem(PREF_KEY)||"null");if(saved&&typeof saved.urgent==="boolean"&&typeof saved.general==="boolean"&&(saved.urgent||saved.general))return saved as AlertPreferences;}catch{}
 return defaults;
}
export function HeaderPushButton(){
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null);
 const [supported,setSupported]=useState(false),[enabled,setEnabled]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const [saved,setSaved]=useState<AlertPreferences>(defaults),[preferences,setPreferences]=useState<AlertPreferences>(defaults);
 const [permission,setPermission]=useState<NotificationPermission>("default");
 useEffect(()=>{
   const present="Notification" in window&&"serviceWorker" in navigator&&"PushManager" in window;
   setSupported(present);const p=getSavedPreferences();setSaved(p);setPreferences(p);
   if(present){setPermission(Notification.permission);registration().then(reg=>reg?.pushManager.getSubscription()).then(sub=>setEnabled(Boolean(sub)&&Notification.permission==="granted")).catch(()=>undefined)}
 },[]);
 const changed=saved.urgent!==preferences.urgent||saved.general!==preferences.general;
 const choices=preferences.urgent||preferences.general;
 function open(){setPreferences(saved);setMessage("");if(dialog.current&&!dialog.current.open)dialog.current.showModal()}
 useEffect(()=>{
   const show=()=>{setPreferences(saved);setMessage("");if(dialog.current&&!dialog.current.open)dialog.current.showModal()};
   window.addEventListener(OPEN_ALERTS_EVENT,show);return()=>window.removeEventListener(OPEN_ALERTS_EVENT,show);
 },[saved]);
 async function save(){
   if(busy||!choices)return;
   if(!supported){setMessage("On iPhone, install the Community App on your Home Screen and open it there first.");return}
   if(!publicKey){setMessage("Alerts are temporarily unavailable.");return}
   if(Notification.permission==="denied"){setPermission("denied");setMessage("Notifications are blocked in your browser or device settings.");return}
   setBusy(true);setMessage("");
   let created:PushSubscription|null=null;
   try{
    // Call the permission prompt directly from the member's tap.
    if(Notification.permission!=="granted"){
     const result=await Notification.requestPermission();setPermission(result);
     if(result!=="granted"){setMessage("Alerts were not enabled. You can change this later in Settings.");return}
    }
    const reg=await registration();if(!reg)throw Error("Could not connect alerts on this device.");
    let sub=await reg.pushManager.getSubscription();
    if(!sub){sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:toKey(publicKey)});created=sub;}
    const res=await fetch("/api/push/subscribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({subscription:sub,preferences})});
    if(!res.ok)throw Error((await res.json().catch(()=>null))?.message||"Preferences could not be saved.");
    try{localStorage.setItem(PREF_KEY,JSON.stringify(preferences));}catch{}
    setEnabled(true);setSaved({...preferences});setMessage("Alert preferences saved on this device.");
   }catch(error){if(created)await created.unsubscribe().catch(()=>false);setMessage(error instanceof Error?error.message:"Could not save alerts.");}
   finally{setBusy(false)}
 }
 async function disable(){
   if(busy)return;setBusy(true);setMessage("");
   try{
    const reg=await registration(),sub=await reg?.pushManager.getSubscription();
    if(sub){const res=await fetch("/api/push/subscribe",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({endpoint:sub.endpoint})});
      if(!res.ok)throw Error("Could not turn off alerts. Try again.");
      await sub.unsubscribe();
    }
    setEnabled(false);setMessage("Alerts are off on this device.");
   }catch(error){setMessage(error instanceof Error?error.message:"Could not turn off alerts.");}
   finally{setBusy(false)}
 }
 return <>
  <button type="button" ref={trigger} className="tap-spring relative grid size-11 place-items-center rounded-xl bg-academy-panel border border-white/15" onClick={open} aria-label="Alert preferences" aria-haspopup="dialog">
   {enabled?<><Bell size={19}/><span className="absolute right-2 top-2 size-2 rounded-full bg-academy-blue"/></>:<BellOff size={19}/>}
  </button>
  <dialog ref={dialog} aria-label="Academy alerts" onClose={()=>trigger.current?.focus()} onClick={e=>{if(e.target===dialog.current&&!busy)dialog.current?.close()}} className="m-0 mt-auto w-full max-w-none max-h-[90dvh] overflow-y-auto rounded-t-2xl bg-academy-charcoal p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-academy-foreground backdrop:bg-black/65 sm:m-auto sm:max-w-md sm:rounded-2xl">
   <div className="flex items-center justify-between gap-2">
    <div className="flex gap-3 items-center"><span className="size-11 rounded-xl bg-academy-panel grid place-items-center text-academy-accent"><Bell size={21}/></span><div><h2 className="font-display font-semibold text-xl">Academy alerts</h2><p className="text-xs text-academy-muted">{enabled?"Enabled on this device":"Not enabled"}</p></div></div>
    <button type="button" aria-label="Close alerts" className="grid size-11 place-items-center" disabled={busy} onClick={()=>dialog.current?.close()}><X size={20}/></button>
   </div>
   <p className="mt-4 text-sm leading-6 text-academy-mist">Choose what you want to hear from The Club. Change your preferences anytime on this device.</p>
   <div className="mt-4 space-y-2">
    <label className="flex items-center justify-between gap-4 rounded-xl bg-academy-panel p-4 cursor-pointer"><span><span className="block text-sm font-semibold">Urgent schedule changes</span><span className="mt-1 block text-xs text-academy-muted">Closures, holiday and class changes.</span></span><input type="checkbox" checked={preferences.urgent} onChange={e=>setPreferences(p=>({...p,urgent:e.target.checked}))} className="size-5 accent-cyan-400"/></label>
    <label className="flex items-center justify-between gap-4 rounded-xl bg-academy-panel p-4 cursor-pointer"><span><span className="block text-sm font-semibold">Club news & events</span><span className="mt-1 block text-xs text-academy-muted">Newsletters, general updates and events.</span></span><input type="checkbox" checked={preferences.general} onChange={e=>setPreferences(p=>({...p,general:e.target.checked}))} className="size-5 accent-cyan-400"/></label>
   </div>
   {!supported&&<p className="mt-4 text-xs text-academy-muted leading-5 flex gap-2"><Info size={17} className="shrink-0 text-academy-accent"/>On iPhone, open Safari, tap Share (via the page menu if needed), choose Add to Home Screen, then open the app from your Home Screen.</p>}
   {permission==="denied"&&<p className="mt-3 text-xs text-academy-citrus">Check your device notification settings to allow alerts.</p>}
   <button type="button" onClick={save} disabled={busy||!choices||(enabled&&!changed)} className="mt-5 min-h-12 w-full rounded-xl bg-academy-blue disabled:opacity-50 font-bold text-[#101319]">{busy?"Working…":enabled?"Save preferences":"Enable alerts"}</button>
   {enabled&&<button type="button" disabled={busy} onClick={disable} className="mt-2 w-full min-h-11 font-semibold text-sm text-academy-muted">Turn off all alerts</button>}
   {!!message&&<p role="status" className="mt-3 flex items-start gap-2 text-sm leading-5 text-academy-foreground"><CheckCircle2 size={17} className="shrink-0 text-academy-accent"/>{message}</p>}
  </dialog>
 </>;
}
