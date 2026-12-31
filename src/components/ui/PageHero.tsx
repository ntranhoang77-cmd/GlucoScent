import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "./Section";
import { SubNav, type SubNavItem } from "./SubNav";
import { Words } from "./Words";

export type { SubNavItem };

/** Đầu trang con (kèm khối hình ở cột phải nếu có) + dải mục lục dính (sticky) để chuyển nhanh giữa các phần. */
export function PageHero({
  id,
  eyebrow,
  title,
  description,
  items,
  aside,
}: {
  id?: string;
  eyebrow: ReactNode;
  title: string;
  description: ReactNode;
  items: SubNavItem[];
  aside?: ReactNode;
}) {
  return (
    <>
      <section id={id} className="relative overflow-hidden border-b border-slate-200/80">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -left-40 -top-48 h-[520px] w-[520px] rounded-full bg-mist/70 blur-3xl" />
          <div className="bg-clinical-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        </div>
        <div
          className={cn(
            "relative mx-auto grid max-w-7xl grid-cols-1 gap-8 px-5 pb-12 pt-10 sm:px-8 sm:pt-14",
            Boolean(aside) && "items-center lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12 lg:pt-12",
          )}
        >
          <div className="max-w-3xl">
            <Badge className="rise">{eyebrow}</Badge>
            <h1
              aria-label={title}
              style={{ "--d": 0.04 } as CSSProperties}
              className="rise-words text-balance mt-5 text-[2.3rem] font-extrabold leading-[1.06] tracking-tight text-ink sm:text-[3.1rem]"
            >
              <Words>{title}</Words>
            </h1>
            <p style={{ "--d": 0.2 } as CSSProperties} className="rise text-pretty mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
              {description}
            </p>
          </div>
          {aside}
        </div>
      </section>
      <SubNav items={items} />
    </>
  );
}
