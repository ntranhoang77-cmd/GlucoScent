import type { ReactNode } from "react";
import { Badge } from "./Section";
import { Reveal } from "./Reveal";

export type SubNavItem = { href: string; label: string };

/** Đầu trang con + dải mục lục dính (sticky) để chuyển nhanh giữa các phần. */
export function PageHero({
  eyebrow,
  title,
  description,
  items,
  aside,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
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
        <div className="relative mx-auto grid max-w-7xl gap-8 px-5 pb-12 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end">
          <Reveal>
            <Badge>{eyebrow}</Badge>
            <h1 className="text-balance mt-5 text-[2.3rem] font-extrabold leading-[1.06] tracking-tight text-ink sm:text-[3.1rem]">
              {title}
            </h1>
            <p className="text-pretty mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-soft">{description}</p>
          </Reveal>
          {aside && <Reveal delay={0.1}>{aside}</Reveal>}
        </div>
      </section>
      <nav
        aria-label="Mục lục trang"
        className="sticky top-16 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl"
      >
        <ul className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 py-2 sm:px-8">
          {items.map((item) => (
            <li key={item.href} className="shrink-0">
              <a
                href={item.href}
                className="inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium text-ink-soft transition hover:bg-surface hover:text-brand"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
