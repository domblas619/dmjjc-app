"use client";
import Image from "next/image";
import {X} from "lucide-react";
import {useRef,type ReactNode} from "react";
type Props={src:string;alt:string;children:ReactNode};
export function ImageLightbox({src,alt,children}:Props){
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),previousOverflow=useRef("");
 function open(){previousOverflow.current=document.body.style.overflow;document.body.style.overflow="hidden";dialog.current?.showModal()}
 function close(){dialog.current?.close()}
 return <>
  <button ref={trigger} type="button" onClick={open} className="group/image block w-full cursor-zoom-in text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-academy-accent" aria-label={"Open image: "+alt}>{children}</button>
  <dialog ref={dialog} aria-label={alt} onClose={()=>{document.body.style.overflow=previousOverflow.current;trigger.current?.focus()}} onClick={e=>{if(e.target===dialog.current)close()}} className="m-0 w-screen max-w-none h-[100dvh] max-h-none bg-[#05070a]/95 text-academy-foreground p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] backdrop:bg-black/95">
   <div className="mx-auto flex h-full flex-col max-w-5xl gap-3 pointer-events-none">
    <div className="flex items-center justify-between gap-3 pointer-events-auto"><p className="min-w-0 truncate text-sm font-semibold text-academy-muted">{alt}</p><button type="button" autoFocus onClick={close} aria-label="Close image" className="tap-spring flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-academy-blue text-[#101319] font-semibold px-4">Close <X size={18}/></button></div>
    <div className="relative flex-1 pointer-events-auto"><Image src={src} alt={alt} fill sizes="100vw" className="object-contain"/></div>
   </div>
  </dialog>
 </>;
}
