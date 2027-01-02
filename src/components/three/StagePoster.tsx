import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type StagePosterProps = {
  /** Ảnh chụp sẵn từ chính mô hình 3D. */
  children: ReactNode;
  /** Mô hình 3D đã vẽ xong: ảnh tan dần nhường chỗ. */
  hidden: boolean;
  loading: boolean;
  /** Đặt dòng báo đang tải ở góc phải, nơi các nút của mô hình sẽ hiện ra. Không có thì nằm giữa. */
  corner?: boolean;
};

/** Ảnh chờ: hiện ngay khi mở trang, trong lúc khối 3D chưa tải. */
export function StagePoster({ children, hidden, loading, corner }: StagePosterProps) {
  return (
    <div aria-hidden data-loop className={cn("pointer-events-none absolute inset-0 transition-opacity duration-700 [container-type:size]", hidden && "opacity-0")}>
      {children}
      <span
        className={cn(
          "absolute inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-sky-200/80 bg-white/90 px-3 py-1.5 text-xs font-medium text-ink-soft shadow-sm transition-opacity duration-300",
          corner ? "right-3 top-4 sm:right-4 sm:top-5" : "left-1/2 top-4 -translate-x-1/2",
          loading && !hidden ? "opacity-100" : "opacity-0",
        )}
      >
        <span className={cn("h-3.5 w-3.5 rounded-full border-2 border-sky-200 border-t-accent", loading && !hidden && "animate-spin")} />
        Đang mở 3D
      </span>
    </div>
  );
}
