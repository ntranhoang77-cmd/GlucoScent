import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./Reveal";

export function Badge({
  children,
  className,
  tone = "brand",
}: {
  children: ReactNode;
  className?: string;
  tone?: "brand" | "amber" | "neutral";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[13px] font-semibold",
        tone === "brand" && "border-sky-200/80 bg-mist/70 text-brand",
        tone === "amber" && "border-amber-200/80 bg-amber-50 text-amber-800",
        tone === "neutral" && "border-slate-200/80 bg-white text-ink-soft",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <Reveal
      effect="parts"
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && <Badge className={cn("part", align === "center" && "mx-auto")}>{eyebrow}</Badge>}
      <h2
        style={{ "--d": 0.06 } as CSSProperties}
        className="part-emerge text-balance mt-4 text-[2rem] font-bold leading-[1.1] tracking-tight text-ink sm:text-[2.6rem]"
      >
        {title}
      </h2>
      {description && (
        <p style={{ "--d": 0.24 } as CSSProperties} className="part text-pretty mt-4 text-[17px] leading-relaxed text-ink-soft">
          {description}
        </p>
      )}
    </Reveal>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto max-w-7xl px-5 sm:px-8", className)}>{children}</div>;
}
