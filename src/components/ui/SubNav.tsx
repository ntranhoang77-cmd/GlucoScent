"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useActivePill } from "./useActivePill";

export type SubNavItem = { href: string; label: string };

/** Dải mục lục dính (sticky): vạch xanh trượt tới mục đang xem khi cuộn trang. */
export function SubNav({ items }: { items: SubNavItem[] }) {
  const [active, setActive] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const clicked = useRef<string | null>(null);
  const pill = useActivePill(listRef, active);

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.href.replace(/^#/, "")))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;

    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        // Mục cuối cùng (theo thứ tự trang) đã chạm dải từ 20% đến 35% chiều cao màn hình.
        // Mục nằm ở cột bên (câu hỏi thường gặp trên máy tính) chỉ sáng khi vừa được bấm.
        const full = Math.max(...sections.map((s) => s.offsetWidth));
        const current = sections.findLast((s) => visible.has(s.id) && (s.offsetWidth > full * 0.6 || s.id === clicked.current));
        if (current) setActive(current.id);
        else if (window.scrollY < sections[0].offsetTop - 200) setActive(null);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    // Theo dõi cả phần đầu trang: nhảy thẳng từ cuối lên đầu thì mục đang sáng phải tắt.
    const hero = listRef.current?.parentElement?.previousElementSibling;
    if (hero) io.observe(hero);
    return () => io.disconnect();
  }, [items]);

  // Trên mobile, cuộn ngang dải mục lục để mục đang xem luôn hiện ra.
  useEffect(() => {
    const list = listRef.current;
    const link = active ? list?.querySelector<HTMLElement>(`a[href="#${active}"]`) : null;
    if (!list || !link) return;
    const left = link.offsetLeft; // ul có position: relative → offsetLeft tính từ mép ul
    if (left < list.scrollLeft || left + link.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollTo({ left: Math.max(0, left - 20), behavior: "smooth" });
    }
  }, [active]);

  return (
    <nav aria-label="Mục lục trang" className="sticky top-16 z-40 border-b border-slate-200/80 bg-white/96 backdrop-blur-xl">
      <ul ref={listRef} className="no-scrollbar wrap relative flex gap-7 overflow-x-auto sm:gap-9">
        {pill && (
          <li
            aria-hidden
            className="absolute bottom-0 left-0 h-[3px] rounded-t-full bg-brand transition-[transform,width] duration-500 ease-soft"
            style={{ transform: `translateX(${pill.left}px)`, width: pill.width }}
          />
        )}
        {items.map((item) => {
          const id = item.href.replace(/^#/, "");
          const isActive = active === id;
          return (
            <li key={item.href} className="relative shrink-0">
              <a
                href={item.href}
                onClick={() => {
                  clicked.current = id;
                }}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "inline-flex min-h-13 items-center text-note font-semibold transition-colors sm:text-body",
                  isActive ? "text-brand" : "text-ink-soft hover:text-brand",
                )}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
