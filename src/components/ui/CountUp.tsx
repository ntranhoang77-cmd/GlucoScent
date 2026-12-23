"use client";

import { useEffect, useRef } from "react";

/** Con số chạy từ 0 khi cuộn tới. HTML gốc luôn chứa số thật (tốt cho SEO và trình đọc màn hình). */
export function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const begin = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - begin) / 1200);
          el.textContent = String(Math.round(to * (1 - (1 - t) ** 4)));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = String(to);
    };
  }, [to]);

  return (
    <span ref={ref} className="tabular-nums">
      {to}
    </span>
  );
}
