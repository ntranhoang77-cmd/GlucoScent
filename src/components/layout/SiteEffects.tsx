"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { foldDetails } from "@/lib/foldDetails";
import { startScrollEngine } from "@/lib/scrollEngine";

/**
 * Hiệu ứng dùng chung cho cả trang, mỗi loại một bộ lắng nghe:
 * - quầng sáng đi theo con trỏ trên các thẻ .glow (chỉ khi dùng chuột);
 * - vòng nước lan từ chỗ bấm trên các nút .press;
 * - câu hỏi thường gặp mở ra, khép lại êm (lib/foldDetails.ts);
 * - mặt nước và các cảnh chạy theo thanh cuộn (lib/scrollEngine.ts);
 * - bấm quay lại hoặc tiến tới: trang hiện ngay ở đúng chỗ cũ, không trượt dài và không diễn lại hiệu ứng xuất hiện;
 * - đi bằng phím Tab tới một khối chưa hiện: khối đó hiện ngay;
 * - hoạt ảnh lặp vô hạn (sóng, bong bóng, dải câu hỏi) trong các khung [data-loop] ngủ khi khuất màn hình cho đỡ tốn pin.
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

    const io = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.target.toggleAttribute("data-asleep", !entry.isIntersecting)),
      { rootMargin: "10% 0px" },
    );
    // Không gấp: chờ trang ổn định rồi mới xem khung nào đang khuất.
    const timer = window.setTimeout(() => document.querySelectorAll("[data-loop]").forEach((el) => io.observe(el)), 1500);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    let timer = 0;
    const onTraverse = () => {
      root.setAttribute("data-instant", "");
      document.querySelectorAll('[data-shown=""]').forEach((el) => el.setAttribute("data-shown", "now"));
      window.clearTimeout(timer);
      timer = window.setTimeout(() => root.removeAttribute("data-instant"), 1600);
    };
    const onFocus = (event: FocusEvent) => {
      const block = event.target instanceof Element ? event.target.closest("[data-reveal]:not([data-shown])") : null;
      block?.setAttribute("data-shown", "now");
    };
    document.addEventListener("focusin", onFocus);
    // Bắt ở pha đầu để chạy trước bộ định tuyến: lúc trang cũ hiện lại thì mọi thứ đã sẵn sàng.
    window.addEventListener("popstate", onTraverse, true);
    return () => {
      document.removeEventListener("focusin", onFocus);
      window.removeEventListener("popstate", onTraverse, true);
      window.clearTimeout(timer);
    };
  }, []);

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
    document.addEventListener("click", foldDetails);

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
      document.removeEventListener("click", foldDetails);
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
