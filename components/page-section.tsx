import { cn } from "@/lib/utils";

type PageSectionProps = {
  id?: string;
  eyebrow?: string;
  title?: string;
  headingLevel?: 1 | 2;
  description?: string;
  tone?: "dark" | "warm" | "transparent";
  children: React.ReactNode;
  className?: string;
};

const tones = { dark: "bg-transparent", warm: "bg-transparent", transparent: "" };

export function PageSection({ id, eyebrow, title, description, headingLevel = 1, tone = "transparent", children, className }: PageSectionProps) {
  const Heading = headingLevel === 2 ? "h2" : "h1";
  return (
    <section id={id} className={cn(tones[tone], className)}>
      <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-12">
        {(eyebrow || title || description) && (
          <div className="mb-6 space-y-2">
            {eyebrow && <p className="text-xs font-semibold uppercase tracking-[.12em] text-academy-accent">{eyebrow}</p>}
            <div>
              {title && <Heading className="font-display text-3xl font-semibold leading-tight tracking-tight text-academy-foreground sm:text-4xl md:text-5xl">{title}</Heading>}
              {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-academy-mist md:text-lg">{description}</p>}
            </div>
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
