import Link from "next/link";
import Image from "next/image";
import { HeaderPushButton } from "@/components/header-push-button";
import { NavLinks } from "@/components/nav-links";

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-academy-line/10 bg-academy-black/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl md:h-20 items-center justify-between gap-2 px-4 md:px-8">
        <Link href="/" className="tap-spring flex min-w-0 items-center gap-2 sm:gap-3">
          <span className="relative block size-10 shrink-0 overflow-hidden sm:size-12">
            <Image
              src="/dmjjc-logo-icon.png"
              alt=""
              fill
              sizes="48px"
              className="object-contain p-1"
              priority
            />
          </span>
          <span>
            <span className="block font-display text-sm font-semibold leading-tight sm:text-base text-academy-foreground">Del Mar Jiu-Jitsu Club</span>
            <span className="mt-0.5 block text-[11px] font-semibold tracking-wide text-academy-accent">Community App</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <HeaderPushButton />
          <div className="hidden items-center gap-2 md:flex">
            <nav className="flex items-center gap-2" aria-label="Primary navigation">
              <NavLinks />
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
