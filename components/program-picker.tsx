"use client";
import {useEffect,useState} from "react";
import {programs,type Program} from "@/lib/day-plan";

export const PROGRAM_KEY="dmjjc-program";
export const PROGRAM_CHANGED="dmjjc-program-changed";
function valid(value:unknown):value is Program {return programs.some(p=>p.value===value);}
export function useProgram(){
  const [program,setProgram]=useState<Program>("all");
  useEffect(()=>{
    function read(){try{const saved=localStorage.getItem(PROGRAM_KEY);if(valid(saved))setProgram(saved);else setProgram("all");}catch{}}
    read();
    const changed=(event:Event)=>{const value=(event as CustomEvent<unknown>).detail;if(valid(value))setProgram(value);};
    const storage=(event:StorageEvent)=>{if(event.key===PROGRAM_KEY||event.key===null)read();};
    window.addEventListener(PROGRAM_CHANGED,changed);window.addEventListener("storage",storage);
    return ()=>{window.removeEventListener(PROGRAM_CHANGED,changed);window.removeEventListener("storage",storage);};
  },[]);
  function select(value:Program){setProgram(value);try{localStorage.setItem(PROGRAM_KEY,value);}catch{}window.dispatchEvent(new CustomEvent(PROGRAM_CHANGED,{detail:value}));}
  return {program,select};
}
export function ProgramPicker({program,onSelect}:{program:Program;onSelect:(value:Program)=>void}){
  return <div className="flex gap-2 overflow-x-auto pb-1 -mr-1 pr-1" role="group" aria-label="Filter classes by program" data-no-swipe>
    {programs.map(p=><button type="button" key={p.value} aria-pressed={program===p.value} onClick={()=>onSelect(p.value)} className={"tap-spring min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold "+(program===p.value?"bg-academy-blue text-[#101319]":"bg-academy-charcoal text-academy-mist border border-academy-line/10")}>{p.label}</button>)}
  </div>;
}
