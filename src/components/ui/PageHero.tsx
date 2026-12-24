import type { CSSProperties, ReactNode } from "react";
import { Badge } from "./Section";
import { SubNav, type SubNavItem } from "./SubNav";
import { Words } from "./Words";

export type { SubNavItem };

/** Đầu trang con + dải mục lục dính (sticky) để chuyển nhanh giữa các phần. */
export function PageHero({
  eyebrow,
  title,
  description,
  items,
  aside,
}: {
  eyebrow: ReactNode;
  title: string;
  description: ReactNode;
  items: SubNavItem[];
  aside?: ReactNode;
}) {
  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200/80">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -left-40 -top-48 h-[520px] w-[520px] rounded-full bg-mist/70 blur-3xl" />
          <div className="bg-clinical-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        </div>
        <div className="relative mx-auto grid grid-cols-1 max-w-7xl gap-8 px-5 pb-12 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end">
          <div>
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
          {aside && (
            <div className="rise" style={{ "--d": 0.32 } as CSSProperties}>
              {aside}
            </div>
          )}
        </div>
      </section>
      <SubNav items={items} />
    </>
  );
}
