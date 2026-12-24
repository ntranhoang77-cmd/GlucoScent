"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { startScrollEngine } from "@/lib/scrollEngine";

/**
 * Hiệu ứng dùng chung cho cả trang, mỗi loại một bộ lắng nghe:
 * - quầng sáng đi theo con trỏ trên các thẻ .glow (chỉ khi dùng chuột);
 * - vòng nước lan từ chỗ bấm trên các nút .press;
 * - mặt nước và các cảnh chạy theo thanh cuộn (lib/scrollEngine.ts).
 */
export function SiteEffects() {
  const pathname = usePathname();
  const engine = useRef<ReturnType<typeof startScrollEngine> | null>(null);

  useEffect(() => {
    engine.current = startScrollEngine();
    return () => engine.current?.stop();
  }, []);

  useEffect(() => {
    engine.current?.scan();
  }, [pathname]);

  useEffect(() => {
    const place = (el: HTMLElement, event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      el.style.setProperty("--x", `${event.clientX - box.left}px`);
      el.style.setProperty("--y", `${event.clientY - box.top}px`);
    };
    const onDown = (event: PointerEvent) => {
      const button = event.target instanceof Element ? event.target.closest<HTMLElement>(".press") : null;
      if (!button) return;
      place(button, event);
      // Đổi qua lại hai giá trị để vòng nước chạy lại từ đầu ở mỗi lần bấm.
      button.dataset.press = button.dataset.press === "a" ? "b" : "a";
    };
    document.addEventListener("pointerdown", onDown, { passive: true });

    let raf = 0;
    const onMove = (event: PointerEvent) => {
      const card = event.target instanceof Element ? event.target.closest<HTMLElement>(".glow") : null;
      if (!card) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => place(card, event));
    };
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (mouse) document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
