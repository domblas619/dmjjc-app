"use client";
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from "react";
import Image from "next/image";
import {ArrowRight,ArrowLeft,Bell,CalendarDays,Check,CheckCircle2,Download,EllipsisVertical,Share,Smartphone,PlusSquare,X,Compass,Info} from "lucide-react";
import {detectInstallDevice,showSetupCard,SETUP_DISMISSED_KEY,OPEN_ALERTS_EVENT,type InstallDevice} from "@/lib/app-setup";
import {programs,type Program} from "@/lib/day-plan";
import {PROGRAM_CHANGED,PROGRAM_KEY,useProgram} from "@/components/program-picker";

type InstallPrompt=Event & {prompt:()=>Promise<void>;userChoice:Promise<{outcome:"accepted"|"dismissed"}>};
type SetupContextValue={ready:boolean;showCard:boolean;standalone:boolean;open:()=>void;dismiss:()=>void};
const SetupContext=createContext<SetupContextValue|null>(null);
const stages=["Welcome","Schedule","Install","Alerts"];
const button="tap-spring min-h-12 rounded-xl bg-academy-blue px-4 font-bold text-[#101319] disabled:opacity-50";
const quiet="tap-spring min-h-11 rounded-xl px-3 text-sm font-semibold text-academy-muted hover:text-academy-foreground";
const descriptions:Record<Program,string>={all:"All classes and programs","adult-gi":"Adult classes and open mats",toddlers:"Our youngest learners",kids:"Kids Jiu-Jitsu schedule",teens:"Teen training sessions","open-mat":"Open training sessions"};

export function AppSetupProvider({children}:{children:ReactNode}){
 const [ready,setReady]=useState(false),[dismissed,setDismissed]=useState(false),[standalone,setStandalone]=useState(false),[hadProgram,setHadProgram]=useState(false);
 const [device,setDevice]=useState<InstallDevice>({platform:"desktop",embedded:false});
 const [prompt,setPrompt]=useState<InstallPrompt|null>(null),[busy,setBusy]=useState(false),[installMessage,setInstallMessage]=useState("");
 const [step,setStep]=useState(0),[installedThisVisit,setInstalledThisVisit]=useState(false);
 const {program,select}=useProgram();
 const dialog=useRef<HTMLDialogElement>(null),origin=useRef<HTMLElement|null>(null),heading=useRef<HTMLHeadingElement>(null),scrollBody=useRef<HTMLDivElement>(null),openAlertsAfterClose=useRef(false);
 useEffect(()=>{
   const mode=window.matchMedia("(display-mode: standalone)");
   const checkMode=()=>setStandalone(mode.matches||Boolean((navigator as Navigator & {standalone?:boolean}).standalone));
   checkMode();setDevice(detectInstallDevice(navigator.userAgent,navigator.maxTouchPoints));
   try{setDismissed(localStorage.getItem(SETUP_DISMISSED_KEY)==="1");setHadProgram(programs.some(p=>p.value===localStorage.getItem(PROGRAM_KEY)));}catch{}
   setReady(true);
   const before=(event:Event)=>{const e=event as InstallPrompt;e.preventDefault();setPrompt(e);};
   const installed=()=>{setInstalledThisVisit(true);setPrompt(null);setInstallMessage("Installed! Open DMJJC App from your Home Screen.");dismiss();};
   const programChanged=()=>setHadProgram(true);
   mode.addEventListener("change",checkMode);window.addEventListener("beforeinstallprompt",before);window.addEventListener("appinstalled",installed);window.addEventListener(PROGRAM_CHANGED,programChanged);
   // Installation does not request notification permission or create a subscription.
   if("serviceWorker" in navigator)void navigator.serviceWorker.register("/sw.js").catch(()=>undefined);
   return ()=>{mode.removeEventListener("change",checkMode);window.removeEventListener("beforeinstallprompt",before);window.removeEventListener("appinstalled",installed);window.removeEventListener(PROGRAM_CHANGED,programChanged)};
 },[]);
 function dismiss(){setDismissed(true);try{localStorage.setItem(SETUP_DISMISSED_KEY,"1");}catch{}}
 function open(){origin.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setStep(0);setInstallMessage("");dialog.current?.showModal();requestAnimationFrame(()=>{if(scrollBody.current)scrollBody.current.scrollTop=0;heading.current?.focus({preventScroll:true})});}
 function go(next:number){if(step===1&&next===2)select(program);setStep(next);setInstallMessage("");requestAnimationFrame(()=>{if(scrollBody.current)scrollBody.current.scrollTop=0;heading.current?.focus({preventScroll:true})});}
 function finish(alerts=false){dismiss();openAlertsAfterClose.current=alerts;dialog.current?.close();}
 function onClose(){if(openAlertsAfterClose.current){openAlertsAfterClose.current=false;window.dispatchEvent(new Event(OPEN_ALERTS_EVENT));}else if(origin.current?.isConnected)origin.current.focus();else document.querySelector<HTMLButtonElement>('[aria-label="Alert preferences"]')?.focus();}
 async function requestInstall(){
   if(!prompt||busy)return;
   const event=prompt;setPrompt(null);setBusy(true);setInstallMessage("");
   try{await event.prompt();const choice=await event.userChoice;setInstallMessage(choice.outcome==="accepted"?"Installation requested. Look for DMJJC App on your device.":"No problem. You can install later from Contact.");}catch{setInstallMessage("Your browser could not open the install prompt. Use the steps below.");}finally{setBusy(false)}
 }
 const installed=standalone||installedThisVisit;
 const title=["Welcome to The Club","Your schedule, your way",installed?"You’re already set up":"Add DMJJC to your Home Screen","Stay in the loop"][step];
 const showCard=ready&&showSetupCard(dismissed,installed,hadProgram);
 return <SetupContext.Provider value={{ready,showCard,standalone:installed,open,dismiss}}>
  {children}
  <dialog ref={dialog} aria-labelledby="app-setup-heading" onClose={onClose} onClick={e=>{if(e.target===dialog.current&&!busy)dialog.current?.close()}} className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-academy-charcoal text-academy-foreground backdrop:bg-black/70 sm:m-auto sm:max-w-md sm:rounded-3xl" data-no-swipe>
   <div className="flex max-h-[92dvh] min-h-0 flex-col">
    <div className="shrink-0 px-5 pt-4 pb-2 sm:px-6">
    <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold tracking-wide text-academy-accent">COMMUNITY APP · {step+1} OF 4</p><button type="button" className="tap-spring grid size-11 shrink-0 place-items-center rounded-xl bg-academy-panel" aria-label="Close setup" disabled={busy} onClick={()=>dialog.current?.close()}><X size={19}/></button></div>
    <div className="mt-2 grid grid-cols-4 gap-1.5" aria-label={`Step ${step+1} of 4: ${stages[step]}`}>{stages.map((stage,index)=><span aria-hidden="true" key={stage} className={`h-1 rounded-full ${index<=step?"bg-academy-blue":"bg-white/10"}`}/>)}</div>
    </div>
    <div ref={scrollBody} className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-5 pb-4 sm:px-6">
    {step===0&&<div className="mt-4 flex items-center gap-4"><AppIcon/><p className="text-xs font-semibold uppercase tracking-[.16em] text-academy-muted">More than<br/>Jiu-Jitsu.</p></div>}
    <h2 ref={heading} tabIndex={-1} id="app-setup-heading" className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight focus:outline-none">{title}</h2>
    {step===0&&<>
     <p className="mt-2 text-sm leading-6 text-academy-muted">Everything you need for your training, in one place. No account or registration required.</p>
     <div className="mt-5 space-y-2"><Feature icon={CalendarDays} title="Know when to train" detail="See what’s next and check the weekly schedule."/><Feature icon={Smartphone} title="Your Club, one tap away" detail="Keep the app on your phone’s Home Screen."/><Feature icon={Bell} title="Never miss important club news" detail="Choose the updates that matter to you."/></div>
    </>}
    {step===1&&<>
     <p className="mt-2 text-sm leading-6 text-academy-muted">Pick your primary program. You can change this filter on Home or Calendar anytime.</p>
     <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="Choose your primary program">{programs.map(p=><button key={p.value} type="button" aria-pressed={program===p.value} onClick={()=>{select(p.value);setHadProgram(true)}} className={`tap-spring relative min-h-[76px] rounded-xl border p-3 text-left ${program===p.value?"border-academy-blue bg-academy-blue/15":"border-white/10 bg-academy-panel"}`}><span className="block text-sm font-bold">{p.label}</span><span className="mt-1 block text-xs leading-4 text-academy-muted">{descriptions[p.value]}</span>{program===p.value&&<Check aria-hidden="true" size={15} className="absolute right-2 top-2 text-academy-accent"/>}</button>)}</div>
    </>}
    {step===2&&<>
     {installed?<div className="mt-4 flex gap-3 rounded-xl border border-academy-blue/30 bg-academy-panel p-4"><CheckCircle2 className="shrink-0 text-academy-accent"/><p className="text-sm leading-5">DMJJC App is ready to open from your Home Screen. No additional installation needed.</p></div>:<>
       <p className="mt-2 text-sm leading-6 text-academy-muted">Open the app instantly, without searching for the website or downloading from an app store.</p>
       <div className="mt-4 flex items-center justify-center gap-3 rounded-2xl bg-academy-black/70 p-4"><AppIcon small/><div><p className="font-display text-lg font-semibold">DMJJC App</p><p className="text-xs text-academy-muted">Your Home Screen icon</p></div></div>
       {prompt&&!device.embedded&&<button type="button" onClick={requestInstall} disabled={busy} className={`${button} mt-4 flex w-full items-center justify-center gap-2`}><Download size={18}/>{busy?"Opening installer…":"Install app"}</button>}
       <InstallSteps device={device}/>
       {device.platform==="ios"&&<p className="mt-3 flex gap-2 text-xs leading-5 text-academy-muted"><Info className="shrink-0 text-academy-accent" size={16}/>After opening the installed app, check your program preference and enable alerts there if you want them.</p>}
     </>}
     {installMessage&&<p role="status" className="mt-3 rounded-xl bg-academy-panel p-3 text-sm leading-5">{installMessage}</p>}
    </>}
    {step===3&&<>
     <p className="mt-2 text-sm leading-6 text-academy-muted">Alerts are entirely optional. You decide what appears on this device.</p>
     <div className="mt-4 space-y-2"><Feature icon={Bell} title="Urgent schedule changes" detail="Closures, holidays and last-minute class updates."/><Feature icon={CalendarDays} title="Club news & events" detail="Newsletters, announcements and upcoming events."/></div>
     {device.platform==="ios"&&!standalone&&<p className="mt-3 rounded-xl border border-academy-citrus/30 p-3 text-sm leading-5 text-academy-citrus">On iPhone, first open DMJJC App from the Home Screen to enable alerts.</p>}
     <button type="button" className={`${button} mt-5 flex w-full items-center justify-center gap-2`} onClick={()=>finish(true)}><Bell size={18}/>Choose alert preferences</button>
    </>}
    </div>
    <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/10 px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] sm:px-6">
     {step>0?<button type="button" onClick={()=>go(step-1)} className={`${quiet} flex items-center gap-1`} disabled={busy}><ArrowLeft size={16}/>Back</button>:<button type="button" className={quiet} onClick={()=>finish()}>Skip setup</button>}
     {step<3?<button type="button" className={`${button} flex min-w-[7.5rem] items-center justify-center gap-2`} disabled={busy} onClick={()=>go(step+1)}>{step===2?"Continue":"Next"}<ArrowRight size={17}/></button>:<button type="button" className={quiet} onClick={()=>finish()}>Done for now</button>}
    </div>
   </div>
  </dialog>
 </SetupContext.Provider>;
}
function AppIcon({small=false}:{small?:boolean}){return <Image src="/icons/app/dmjjc-app-icon-192.png" alt="" width={small?64:80} height={small?64:80} className="shrink-0 rounded-2xl border border-white/10"/>;}
function Feature({icon:Icon,title,detail}:{icon:typeof Bell;title:string;detail:string}){return <div className="flex items-center gap-3 rounded-xl bg-academy-panel p-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-academy-charcoal text-academy-accent"><Icon size={21}/></span><span className="min-w-0"><span className="block text-sm font-semibold">{title}</span><span className="mt-1 block text-xs leading-4 text-academy-muted">{detail}</span></span></div>;}
function InstallSteps({device}:{device:InstallDevice}){
 const ios=device.platform==="ios",android=device.platform==="android";
 const rows=ios?[{icon:Compass,text:"Open this site in Safari."},{icon:Share,text:"Tap Share (in Safari’s page menu if needed)."},{icon:PlusSquare,text:"Choose Add to Home Screen."},{icon:Check,text:"Turn on Open as Web App if offered, then tap Add."}]:android?[{icon:Compass,text:"Open this site in Chrome."},{icon:EllipsisVertical,text:"Tap the three-dot menu."},{icon:Download,text:"Choose Install app, Install and create shortcut, or Add to Home Screen."},{icon:Check,text:"Confirm Install or Add."}]:[{icon:Smartphone,text:"On your phone, visit app.delmarjiujitsuclub.com."},{icon:Share,text:"On iPhone, use Safari’s Share menu and Add to Home Screen."},{icon:Download,text:"On Android, use Chrome’s Install app option."}];
 return <div className="mt-4">{device.embedded&&<p className="mb-3 rounded-xl border border-academy-citrus/30 p-3 text-xs leading-5 text-academy-citrus">You’re in an in-app browser. Use its menu to open this page in {ios?"Safari":"Chrome"}, then follow the steps.</p>}<p className="mb-2 text-xs font-semibold uppercase tracking-wider text-academy-muted">{ios?"iPhone / iPad":android?"Android":"On your phone"}</p><ol className="space-y-2">{rows.map(({icon:Icon,text},i)=><li key={i} className="flex items-center gap-3 rounded-xl bg-academy-panel p-3 text-sm leading-5"><Icon aria-hidden="true" size={20} className="shrink-0 text-academy-accent"/><span className="min-w-0"><b className="mr-1 text-academy-accent">{i+1}.</b>{text}</span></li>)}</ol></div>;
}
export function HomeSetupCard(){const ctx=useContext(SetupContext);if(!ctx?.showCard)return null;return <div className="mb-3 flex items-center gap-3 rounded-2xl border border-academy-blue/25 bg-academy-charcoal p-2.5" data-no-swipe><button type="button" onClick={ctx.open} className="tap-spring flex min-h-12 min-w-0 flex-1 items-center gap-3 text-left"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-academy-panel text-academy-accent">{ctx.standalone?<CalendarDays size={21}/>:<Smartphone size={21}/>}</span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{ctx.standalone?"Personalize your schedule":"Install DMJJC App"}</span><span className="block text-xs leading-4 text-academy-muted">{ctx.standalone?"Set up training and alerts":"One tap from your Home Screen"}</span></span><ArrowRight size={17} className="shrink-0 text-academy-accent"/></button><button type="button" aria-label="Dismiss app setup card" onClick={ctx.dismiss} className="tap-spring grid size-11 shrink-0 place-items-center rounded-xl text-academy-muted"><X size={17}/></button></div>;}
export function ContactSetupLink(){const ctx=useContext(SetupContext);return <button type="button" onClick={ctx?.open} disabled={!ctx?.ready} className="tap-spring mb-5 flex min-h-16 w-full items-center gap-3 rounded-xl border border-academy-blue/30 bg-academy-panel p-3 text-left"><Smartphone size={23} className="shrink-0 text-academy-accent"/><span className="min-w-0 flex-1"><span className="block font-semibold">App setup & installation</span><span className="mt-1 block text-xs text-academy-muted">Personalize your schedule, add to Home Screen, or choose alerts.</span></span><ArrowRight size={17} className="shrink-0 text-academy-accent"/></button>;}
