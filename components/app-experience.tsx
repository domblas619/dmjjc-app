"use client";
import {useEffect,useRef,useState,useTransition,type ReactNode} from "react";
import {usePathname,useRouter} from "next/navigation";

const tabs=["/","/updates","/events","/videos","/contact"];
type TouchStart={x:number;y:number;time:number;scroll:number};
export function AppExperience({children}:{children:ReactNode}){
 const router=useRouter(),path=usePathname();
 const main=useRef<HTMLElement>(null),lastPath=useRef(path),positions=useRef<Record<string,number>>({});
 const gesture=useRef<TouchStart|null>(null);
 const [refreshing,startRefresh]=useTransition(),[pull,setPull]=useState(false);

 useEffect(()=>{
  const prior=lastPath.current, nextIndex=tabs.indexOf(path), priorIndex=tabs.indexOf(prior);
  lastPath.current=path;
  if(prior!==path&&nextIndex>=0&&priorIndex>=0){
    const y=positions.current[path]||0;
    requestAnimationFrame(()=>window.scrollTo({top:y,behavior:"instant"}));
    if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      main.current?.animate([{opacity:0.82,transform:`translateX(${(nextIndex>priorIndex?1:-1)*12}px)`},{opacity:1,transform:"translateX(0)"}],{duration:170,easing:"cubic-bezier(.22,.8,.3,1)"});
    }
  }
  const save=()=>{if(tabs.includes(path))positions.current[path]=window.scrollY;};
  window.addEventListener("scroll",save,{passive:true});
  return ()=>window.removeEventListener("scroll",save);
 },[path]);

 function onTouchStart(event:React.TouchEvent){
  if(event.touches.length!==1||!tabs.includes(path)){gesture.current=null;return}
  const target=event.target as Element;
  const t=event.touches[0];
  if(t.clientX<27||t.clientX>window.innerWidth-27||target.closest("a,button,input,select,textarea,iframe,[role=dialog],[data-no-swipe]")){gesture.current=null;return}
  gesture.current={x:t.clientX,y:t.clientY,time:Date.now(),scroll:window.scrollY};
 }
 function onTouchEnd(event:React.TouchEvent){
  const s=gesture.current;gesture.current=null;
  if(!s||event.changedTouches.length!==1||Date.now()-s.time>850)return;
  const t=event.changedTouches[0],dx=t.clientX-s.x,dy=t.clientY-s.y;
  if(Math.abs(dx)>75&&Math.abs(dx)>Math.abs(dy)*1.7&&Math.abs(window.scrollY-s.scroll)<20){
   const index=tabs.indexOf(path)+(dx<0?1:-1);
   if(index>=0&&index<tabs.length)router.push(tabs[index]);
  } else if(s.scroll<=1&&window.scrollY<=1&&dy>125&&dy>Math.abs(dx)*2&&window.matchMedia("(display-mode: standalone)").matches){
   setPull(true);startRefresh(()=>router.refresh());window.setTimeout(()=>setPull(false),1100);
  }
 }
 return <main ref={main} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={()=>{gesture.current=null}} className="pb-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom))] pt-[calc(var(--header-height)+env(safe-area-inset-top))] md:pb-10">
  {(refreshing||pull)&&<p role="status" className="fixed top-[calc(var(--header-height)+env(safe-area-inset-top)+.5rem)] z-40 left-1/2 -translate-x-1/2 px-3 py-2 bg-academy-charcoal rounded-full text-xs font-semibold text-academy-accent border border-academy-accent/30">Refreshing schedule…</p>}
  {children}
 </main>;
}
