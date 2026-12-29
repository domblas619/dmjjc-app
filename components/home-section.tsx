import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type HomeSectionProps = {
  id?: string;
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  tone?: "dark" | "warm";
  children: React.ReactNode;
};

const tones = {
  dark: "bg-transparent",
  warm: "bg-transparent"
};

export function HomeSection({ id, title, description, actionHref, actionLabel, tone = "dark", children }: HomeSectionProps) {
  const isExternalAction = actionHref?.startsWith("http");

  return (
    <section id={id} className={cn("scroll-mt-20", tones[tone])}>
      <div className="mx-auto w-full max-w-6xl px-4 py-4 md:px-8 md:py-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-[9rem] flex-1">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-academy-foreground md:text-3xl">{title}</h2>
            {description && <p className="mt-1 max-w-2xl text-sm font-medium leading-5 text-academy-mist md:text-base">{description}</p>}
          </div>
          {actionHref && actionLabel && (
            <Link
              href={actionHref}
              target={isExternalAction ? "_blank" : undefined}
              rel={isExternalAction ? "noreferrer" : undefined}
              className="tap-spring inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-academy-panel px-3 text-sm font-semibold text-academy-accent hover:text-academy-foreground"
            >
              {actionLabel}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
