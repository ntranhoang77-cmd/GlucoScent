"use client";

import { useEffect, useState, type RefObject } from "react";

/** Vị trí của mục đang chọn ([aria-current]) trong một danh sách, để viên nền trượt tới đó. */
export function useActivePill(list: RefObject<HTMLElement | null>, active: string | null) {
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const place = () => {
      const item = el.querySelector<HTMLElement>("[aria-current]")?.parentElement;
      setPill(item?.offsetWidth ? { left: item.offsetLeft, width: item.offsetWidth } : null);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(el);
    return () => observer.disconnect();
  }, [list, active]);

  return pill;
}
