"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, HelpCircle, Home, Megaphone, PlaySquare } from "lucide-react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/updates", label: "Updates", icon: Megaphone },
  { href: "/events", label: "Calendar", icon: CalendarDays },
  { href: "/videos", label: "Videos", icon: PlaySquare },
  { href: "/contact", label: "Contact", icon: HelpCircle }
];

export function NavLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  const activeIndex=Math.max(0,links.findIndex(({href})=>pathname===href || (href!=="/"&&pathname.startsWith(href))));
  return <>
    {mobile&&<span aria-hidden="true" className="hub-nav-indicator pointer-events-none absolute rounded-xl bg-academy-blue" style={{"--hub-index":activeIndex} as CSSProperties}/>}
    {links.map(({href,label,icon:Icon},index)=>{
      const active=index===activeIndex;
      return <Link key={href} href={href} aria-current={active?"page":undefined} className={cn("tap-spring relative z-10 inline-flex min-w-0 items-center justify-center gap-2 rounded-xl font-semibold",mobile?"min-h-[52px] flex-col gap-0.5 px-1 py-1.5 text-[11px]":"min-h-11 px-3 text-sm",active?(mobile?"text-[#101319]":"bg-academy-blue text-[#101319]"):"text-academy-mist hover:text-academy-foreground")}>
        <Icon size={mobile?22:17} strokeWidth={active?2.4:1.8} aria-hidden="true"/>{label}
      </Link>;
    })}
  </>;
}
