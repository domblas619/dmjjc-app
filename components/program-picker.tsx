"use client";
import {useEffect,useState} from "react";
import {programs,type Program} from "@/lib/day-plan";

const KEY="dmjjc-program";
export function useProgram(){
  const [program,setProgram]=useState<Program>("all");
  useEffect(()=>{
    try{const saved=localStorage.getItem(KEY);if(programs.some(p=>p.value===saved))setProgram(saved as Program);}catch{}
  },[]);
  function select(value:Program){setProgram(value);try{localStorage.setItem(KEY,value);}catch{}}
  return {program,select};
}
export function ProgramPicker({program,onSelect}:{program:Program;onSelect:(value:Program)=>void}){
  return <div className="flex gap-2 overflow-x-auto pb-1 -mr-1 pr-1" role="group" aria-label="Filter classes by program" data-no-swipe>
    {programs.map(p=><button type="button" key={p.value} aria-pressed={program===p.value} onClick={()=>onSelect(p.value)} className={"tap-spring min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold "+(program===p.value?"bg-academy-blue text-[#101319]":"bg-academy-charcoal text-academy-mist border border-academy-line/10")}>{p.label}</button>)}
  </div>;
}
