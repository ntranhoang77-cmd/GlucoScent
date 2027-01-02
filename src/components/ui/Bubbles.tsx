import type { CSSProperties } from "react";

/** left, top: phần trăm khung · size: px · time: giây cho một lượt nổi · wide: chỉ hiện trên máy tính, vì ở màn hình hẹp chúng sẽ bay qua chữ */
const BUBBLES = [
  { left: 90, top: 32, size: 34, time: 14 },
  { left: 74, top: 29, size: 15, time: 11 },
  { left: 46, top: 74, size: 46, time: 15, wide: true },
  { left: 56, top: 90, size: 22, time: 11, wide: true },
  { left: 97, top: 78, size: 54, time: 17, wide: true },
  { left: 72, top: 96, size: 18, time: 12, wide: true },
  { left: 62, top: 14, size: 14, time: 12, wide: true },
];

/** Bọt khí nổi chậm trong làn nước, như trong video giới thiệu. Khuất màn hình thì ngủ (SiteEffects.tsx). */
export function Bubbles() {
  return (
    <div aria-hidden data-loop className="pointer-events-none absolute inset-0 overflow-hidden">
      {BUBBLES.map((b, i) => (
        <span
          key={b.left}
          className={b.wide ? "bubble max-lg:hidden" : "bubble"}
          style={{ left: `${b.left}%`, top: `${b.top}%`, width: b.size, height: b.size, "--time": `${b.time}s`, "--from": `${-i * 2.3}s` } as CSSProperties}
        />
      ))}
    </div>
  );
}
