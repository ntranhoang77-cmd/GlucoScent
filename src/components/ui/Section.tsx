import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Emerge } from "./Emerge";
import { Reveal } from "./Reveal";

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border border-sky-200 bg-white/80 px-3.5 py-1.5 text-mini font-semibold text-brand", className)}>
      {children}
    </span>
  );
}

/** Tiêu đề một phần của trang: ngắn, nói thẳng nội dung, canh trái. `night`: đặt trên nền xanh đêm. */
export function SectionHeading({
  id,
  title,
  description,
  className,
  night,
}: {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
  night?: boolean;
}) {
  return (
    <Reveal effect="parts" className={cn("max-w-2xl", className)}>
      <h2 id={id} className={cn("text-balance text-heading", night ? "text-white" : "text-navy")}>
        <Emerge delay={0.06}>{title}</Emerge>
      </h2>
      {description && (
        <p style={{ "--d": 0.24 } as CSSProperties} className={cn("part mt-3 text-body sm:mt-4 sm:text-lead", night ? "text-night-ink" : "text-ink-soft")}>
          {description}
        </p>
      )}
    </Reveal>
  );
}

/** Tiêu đề ở cột trái, nội dung ở cột phải (máy tính); xếp chồng trên điện thoại. */
export function Split({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-1 gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]", className)}>{children}</div>;
}
