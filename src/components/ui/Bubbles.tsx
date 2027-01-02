import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/** left, top: phần trăm khung · size: px · time: giây cho một lượt nổi */
const WIDE = [
  { left: 90, top: 32, size: 34, time: 14 },
  { left: 74, top: 29, size: 15, time: 11 },
  { left: 46, top: 74, size: 46, time: 15 },
  { left: 56, top: 90, size: 22, time: 11 },
  { left: 97, top: 78, size: 54, time: 17 },
  { left: 72, top: 96, size: 18, time: 12 },
  { left: 62, top: 14, size: 14, time: 12 },
];
/** Màn hình hẹp: chỉ nổi cạnh sản phẩm và tan trước khi tới tiêu đề, vì bọt lướt qua chữ trông như một dấu thừa. */
const NARROW = [
  { left: 86, top: 51, size: 32, time: 14 },
  { left: 70, top: 50, size: 14, time: 11 },
];

/** Bọt khí nổi chậm trong làn nước, như trong video giới thiệu. Khuất màn hình thì ngủ (SiteEffects.tsx). */
export function Bubbles() {
  const set = (bubbles: typeof WIDE, shown: string) =>
    bubbles.map((b, i) => (
      <span
        key={shown + i}
        className={cn("bubble", shown)}
        style={{ left: `${b.left}%`, top: `${b.top}%`, width: b.size, height: b.size, "--time": `${b.time}s`, "--from": `${-i * 2.3}s` } as CSSProperties}
      />
    ));
  return (
    <div aria-hidden data-loop className="pointer-events-none absolute inset-0 overflow-hidden">
      {set(WIDE, "max-lg:hidden")}
      {set(NARROW, "lg:hidden")}
    </div>
  );
}
