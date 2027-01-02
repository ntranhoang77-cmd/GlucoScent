import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Silk } from "./Silk";
import { SubNav, type SubNavItem } from "./SubNav";
import { Words } from "./Words";

export type { SubNavItem };

/** Đầu trang con trên nền lụa nước (kèm khối hình ở cột phải nếu có) + dải mục lục dính (sticky) để chuyển nhanh giữa các phần. */
export function PageHero({
  id,
  title,
  description,
  items,
  aside,
  children,
}: {
  id?: string;
  title: string;
  description: ReactNode;
  items: SubNavItem[];
  aside?: ReactNode;
  /** Nội dung nằm ngay dưới lời giới thiệu. */
  children?: ReactNode;
}) {
  return (
    <>
      <section id={id} className="silk -mt-16 pt-16">
        <Silk />
        <div
          className={cn(
            "wrap grid grid-cols-1 gap-8 py-10 sm:py-14",
            Boolean(aside) && "items-center lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14 lg:py-12",
          )}
        >
          <div className="max-w-2xl">
            <h1 aria-label={title} className="rise-words text-balance text-title text-navy">
              <Words>{title}</Words>
            </h1>
            <p style={{ "--d": 0.16 } as CSSProperties} className="rise mt-4 text-lead text-ink-soft">
              {description}
            </p>
            {children}
          </div>
          {aside}
        </div>
      </section>
      <SubNav items={items} />
    </>
  );
}
