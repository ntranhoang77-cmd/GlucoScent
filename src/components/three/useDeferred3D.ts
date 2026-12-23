"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

const whenIdle = (run: () => void) => {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(run, { timeout: 2500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(run, 600);
  return () => clearTimeout(id);
};

/** Mạng tiết kiệm dữ liệu hoặc rất chậm: không tự tải khối 3D nặng. */
function isFrugal() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(connection?.saveData) || /2g/.test(connection?.effectiveType ?? "");
}

/**
 * Quyết định lúc nào mới tải khối 3D (khoảng 240 KB mã), để trang hiện và bấm được ngay:
 * - luôn đợi trang tải xong, trình duyệt rảnh và khung 3D thật sự nằm trên màn hình;
 * - `tapOnTouch`: trên điện thoại chỉ tải khi người dùng chạm (dùng cho trang chủ);
 * - mạng yếu: luôn đợi người dùng chạm.
 */
export function useDeferred3D(ref: RefObject<HTMLElement | null>, { tapOnTouch = false } = {}) {
  const [started, setStarted] = useState(false);
  const start = useCallback(() => setStarted(true), []);

  useEffect(() => {
    const el = ref.current;
    if (!el || started || isFrugal()) return;
    if (tapOnTouch && window.matchMedia("(hover: none)").matches) return;

    let cancelIdle = () => {};
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        cancelIdle = whenIdle(start);
      },
      { threshold: 0.45 },
    );
    const watch = () => io.observe(el);
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });
    return () => {
      window.removeEventListener("load", watch);
      io.disconnect();
      cancelIdle();
    };
  }, [ref, started, start, tapOnTouch]);

  return { started, start };
}
