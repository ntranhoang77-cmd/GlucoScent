import { cn } from "@/lib/cn";

/** Sóng hình sin: 8 chu kỳ × 200 đơn vị; khung nhìn chỉ thấy 7 chu kỳ nên dịch một chu kỳ là khớp lại. */
const WAVE = `M0 14 ${Array.from({ length: 16 }, (_, i) => `Q ${50 + i * 100} ${i % 2 ? 26 : 2} ${100 + i * 100} 14`).join(" ")}`;

/**
 * Mặt nước ở mép trên một phần của trang: bình thường là đường kẻ mảnh, cuộn nhanh thì gợn sóng rồi lắng xuống
 * (lib/scrollEngine.ts điều khiển). Phần cha cần `relative`; màu bên dưới mặt nước lấy theo `className` (text-…).
 * Cả lớp sóng được dời và bóp dẹt như một khối, không sửa nét vẽ bên trong, nên lúc gợn không phải vẽ lại gì.
 * `night`: bên dưới là vùng xanh đêm.
 */
export function Waterline({ className, night }: { className?: string; night?: boolean }) {
  return (
    <div aria-hidden data-night={night || undefined} className={cn("waterline", className)}>
      <div className="waterline-wave">
        <svg viewBox="0 0 1600 28" preserveAspectRatio="none">
          <path d={`${WAVE} V 28 H 0 Z`} fill="currentColor" />
          <path d={WAVE} className="waterline-edge" />
        </svg>
        <svg viewBox="0 0 1600 28" preserveAspectRatio="none" className="waterline-glint">
          <path d={WAVE} />
        </svg>
      </div>
      <span className="waterline-rest" />
    </div>
  );
}
