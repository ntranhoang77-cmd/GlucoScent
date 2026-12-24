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

/** Đứng yên chừng này mili giây mới coi là người dùng dừng lại xem. */
const REST = 350;

/** Phải thấy được chừng này phần của khung 3D. */
const SEEN = 0.45;

/**
 * Quyết định lúc nào mới tải khối 3D (khoảng 240 KB mã), để trang hiện, bấm và cuộn mượt ngay:
 * - luôn đợi trang tải xong, cảnh mở web diễn xong, và người dùng dừng cuộn ở chỗ thấy khung 3D
 *   (chỉ lướt qua thì không tải, vì khởi chạy mã 3D giữa lúc cuộn làm máy yếu bị khựng);
 * - `tapOnTouch`: trên điện thoại chỉ tải khi người dùng chạm (dùng cho trang chủ);
 * - mạng yếu: luôn đợi người dùng chạm.
 */
export function useDeferred3D(ref: RefObject<HTMLElement | null>, { tapOnTouch = false } = {}) {
  const [started, setStarted] = useState(false);
  const [broken, setBroken] = useState(false);
  const start = useCallback(() => setStarted(true), []);
  /** Khối 3D không tải được: ảnh tĩnh ở lại, trang vẫn dùng bình thường. */
  const giveUp = useCallback(() => setBroken(true), []);

  useEffect(() => {
    const el = ref.current;
    if (!el || started || isFrugal()) return;
    if (tapOnTouch && window.matchMedia("(hover: none)").matches) return;

    let seen = false;
    let timer = 0;
    let cancelIdle = () => {};
    const wait = () => {
      window.clearTimeout(timer);
      cancelIdle();
      if (!seen) return;
      timer = window.setTimeout(() => {
        if (document.documentElement.dataset.intro === "run") wait();
        else cancelIdle = whenIdle(start);
      }, REST);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        seen = entry.intersectionRatio >= SEEN - 0.01;
        wait();
      },
      { threshold: SEEN },
    );
    const watch = () => {
      io.observe(el);
      window.addEventListener("scroll", wait, { passive: true });
    };
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });
    return () => {
      window.removeEventListener("load", watch);
      window.removeEventListener("scroll", wait);
      window.clearTimeout(timer);
      io.disconnect();
      cancelIdle();
    };
  }, [ref, started, start, tapOnTouch]);

  return { started, start, broken, giveUp };
}
