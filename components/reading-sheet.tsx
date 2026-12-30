"use client";
import {useCallback,useEffect,useId,useRef,useState,type PointerEvent as ReactPointerEvent,type ReactNode} from "react";
import {X} from "lucide-react";
import {sheetMovement,shouldDismissSheet,type SheetGesture} from "@/lib/reading-sheet-gesture";
import {cn} from "@/lib/utils";

type Props={title:string;trigger:ReactNode;children:ReactNode;triggerClassName?:string;triggerLabel?:string};
type Gesture=SheetGesture&{dragging:boolean;pointerId?:number};
const mobile=()=>window.matchMedia("(max-width:767px)").matches;
const reducedMotion=()=>window.matchMedia("(prefers-reduced-motion:reduce)").matches;

export function ReadingSheet({title,trigger,children,triggerClassName,triggerLabel}:Props){
 const id=useId();
 const dialog=useRef<HTMLDialogElement>(null);
 const opener=useRef<HTMLButtonElement>(null);
 const scrollArea=useRef<HTMLDivElement>(null);
 const closeButton=useRef<HTMLButtonElement>(null);
 const gesture=useRef<Gesture|null>(null);
 const closeTimer=useRef<number|null>(null);
 const releaseScroll=useRef<((restorePosition?:boolean)=>void)|null>(null);
 const [open,setOpen]=useState(false);

 const resetDrag=useCallback(()=>{
  gesture.current=null;
  dialog.current?.removeAttribute("data-dragging");
  dialog.current?.style.removeProperty("--sheet-offset");
 },[]);
 const finishClose=useCallback(()=>{
  if(closeTimer.current!==null){window.clearTimeout(closeTimer.current);closeTimer.current=null}
  const panel=dialog.current;
  resetDrag();
  panel?.removeAttribute("data-closing");
  releaseScroll.current?.();
  releaseScroll.current=null;
  setOpen(false);
  opener.current?.focus({preventScroll:true});
 },[resetDrag]);
 const dismiss=useCallback(()=>{
  const panel=dialog.current;
  if(!panel?.open||closeTimer.current!==null)return;
  gesture.current=null;
  panel.removeAttribute("data-dragging");
  if(reducedMotion()){panel.close();return}
  panel.setAttribute("data-closing","");
  closeTimer.current=window.setTimeout(()=>{closeTimer.current=null;panel.close()},220);
 },[]);

 function show(){
  const panel=dialog.current;
  if(!panel||panel.open)return;
  const body=document.body,root=document.documentElement,y=window.scrollY;
  const saved={
    overflow:body.style.overflow,position:body.style.position,top:body.style.top,
    left:body.style.left,right:body.style.right,width:body.style.width,rootOverflow:root.style.overflow
  };
  releaseScroll.current=(restorePosition=true)=>{
    body.style.overflow=saved.overflow;body.style.position=saved.position;
    body.style.top=saved.top;body.style.left=saved.left;body.style.right=saved.right;body.style.width=saved.width;
    root.style.overflow=saved.rootOverflow;
    if(restorePosition)window.scrollTo({top:y,behavior:"instant"});
  };
  body.style.position="fixed";body.style.top=`-${y}px`;
  body.style.left="0";body.style.right="0";body.style.width="100%";
  body.style.overflow="hidden";root.style.overflow="hidden";
  resetDrag();
  setOpen(true);
  panel.showModal();
  if(scrollArea.current)scrollArea.current.scrollTop=0;
  closeButton.current?.focus({preventScroll:true});
 }

 const move=useCallback((x:number,y:number)=>{
  const g=gesture.current,panel=dialog.current;
  if(!g||!panel?.open)return false;
  if(!g.dragging){
   const direction=sheetMovement(g,x,y);
   if(direction==="cancel"){resetDrag();return false}
   if(direction==="pending")return false;
   g.dragging=true;panel.setAttribute("data-dragging","");
  }
  panel.style.setProperty("--sheet-offset",`${Math.max(0,y-g.y)}px`);
  return true;
 },[resetDrag]);
 const end=useCallback((x:number,y:number)=>{
  const g=gesture.current;
  if(g?.dragging&&shouldDismissSheet(g,x,y,performance.now()))dismiss();
  else resetDrag();
 },[dismiss,resetDrag]);

 // Dragging the handle/header works even when the article is scrolled.
 function startHeader(e:ReactPointerEvent<HTMLElement>){
  if(!mobile()||!e.isPrimary||e.button!==0||(e.target as Element).closest("button,a,input"))return;
  gesture.current={x:e.clientX,y:e.clientY,startedAt:performance.now(),dragging:false,pointerId:e.pointerId};
  e.currentTarget.setPointerCapture(e.pointerId);
 }

 // A downward pull on the content only dismisses at the top. Otherwise it
 // remains a natural article scroll, with no interference with links or video.
 useEffect(()=>{
  if(!open)return;
  const area=scrollArea.current;
  if(!area)return;
  const start=(event:TouchEvent)=>{
   if(!mobile()||event.touches.length!==1||area.scrollTop>1||(event.target as Element).closest("a,button,input,textarea,select,iframe,[data-no-sheet-drag]"))return;
   const t=event.touches[0];
   gesture.current={x:t.clientX,y:t.clientY,startedAt:performance.now(),dragging:false};
  };
  const update=(event:TouchEvent)=>{
   if(event.touches.length!==1){resetDrag();return}
   const g=gesture.current;
   if(!g||g.pointerId!==undefined)return;
   if(!g.dragging&&area.scrollTop>1){resetDrag();return}
   const t=event.touches[0];
   if(move(t.clientX,t.clientY)&&event.cancelable)event.preventDefault();
  };
  const stop=(event:TouchEvent)=>{
   if(!gesture.current||gesture.current.pointerId!==undefined)return;
   const t=event.changedTouches[0];
   if(t)end(t.clientX,t.clientY);else resetDrag();
  };
  area.addEventListener("touchstart",start,{passive:true});
  area.addEventListener("touchmove",update,{passive:false});
  area.addEventListener("touchend",stop);
  area.addEventListener("touchcancel",resetDrag);
  return ()=>{
   area.removeEventListener("touchstart",start);area.removeEventListener("touchmove",update);
   area.removeEventListener("touchend",stop);area.removeEventListener("touchcancel",resetDrag);
  };
 },[open,move,end,resetDrag]);

 useEffect(()=>()=>{if(closeTimer.current!==null)window.clearTimeout(closeTimer.current);releaseScroll.current?.(false);releaseScroll.current=null},[]);

 return <>
  <button ref={opener} type="button" className={cn("tap-spring group w-full text-left",triggerClassName)} aria-haspopup="dialog" aria-expanded={open} aria-controls={id} aria-label={triggerLabel||"Read "+title} onClick={show}>{trigger}</button>
  <dialog ref={dialog} id={id} data-no-swipe className="reading-sheet" role="dialog" aria-modal="true" aria-labelledby={id+"-title"}
   onCancel={event=>{event.preventDefault();dismiss()}} onClose={finishClose}
   onClick={event=>{if(event.target===dialog.current){const r=dialog.current.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismiss()}}}>
   <div className="reading-sheet-frame">
    <header className="reading-sheet-header" onPointerDown={startHeader}
     onPointerMove={e=>{if(gesture.current?.pointerId===e.pointerId)move(e.clientX,e.clientY)}}
     onPointerUp={e=>{if(gesture.current?.pointerId===e.pointerId)end(e.clientX,e.clientY)}}
     onPointerCancel={resetDrag} onLostPointerCapture={()=>{if(gesture.current)resetDrag()}}>
     <span className="reading-sheet-grabber" aria-hidden="true"/>
     <div className="flex items-start gap-3 px-5 pb-4 pt-2 sm:px-6">
      <h2 id={id+"-title"} className="min-w-0 flex-1 break-words font-display text-2xl font-semibold leading-tight text-academy-foreground">{title}</h2>
      <button ref={closeButton} type="button" aria-label="Close details" onClick={dismiss} className="tap-spring grid size-11 shrink-0 place-items-center rounded-full border border-white/10 bg-academy-charcoal text-academy-foreground"><X size={21} aria-hidden="true"/></button>
     </div>
    </header>
    <div ref={scrollArea} className="reading-sheet-content min-w-0 overflow-x-hidden px-5 sm:px-6">
     {open&&children}
    </div>
   </div>
  </dialog>
 </>;
}
