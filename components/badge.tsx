import { cn } from "@/lib/utils";

type BadgeProps = {
  children: React.ReactNode;
  tone?: "blue" | "green" | "amber" | "red" | "neutral";
  className?: string;
};

const tones = {
  blue: "border-academy-blue bg-academy-blue text-[#05080c]",
  green: "border-emerald-300 bg-emerald-300 text-emerald-950",
  amber: "border-academy-citrus bg-academy-citrus text-[#15161c]",
  red: "border-red-300 bg-red-300 text-red-950",
  neutral: "border-academy-line/20 bg-academy-charcoal text-academy-foreground"
};

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-semibold leading-tight", tones[tone], className)}>
      {children}
    </span>
  );
}
