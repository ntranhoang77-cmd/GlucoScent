import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Emerge } from "./Emerge";
import { Reveal } from "./Reveal";

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border border-sky-200/80 bg-mist/70 px-3 py-1 text-[13px] font-semibold text-brand", className)}>
      {children}
    </span>
  );
}

export function SectionHeading({
  title,
  description,
  align = "left",
  className,
}: {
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
      <h2 className="text-balance text-[2rem] font-bold leading-[1.1] tracking-tight text-ink sm:text-[2.6rem]">
        <Emerge delay={0.06}>{title}</Emerge>
      </h2>
      {description && (
        <p style={{ "--d": 0.24 } as CSSProperties} className="part text-pretty mt-4 text-[17px] leading-relaxed text-ink-soft">
          {description}
        </p>
      )}
    </Reveal>
  );
}
