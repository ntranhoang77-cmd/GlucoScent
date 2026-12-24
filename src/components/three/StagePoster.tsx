import { cn } from "@/lib/cn";

type StagePosterProps = {
  src: string;
  width: number;
  height: number;
  /** Mô hình 3D đã vẽ xong: ảnh tan dần nhường chỗ. */
  hidden: boolean;
  loading: boolean;
  /** Khung nằm ngay màn hình đầu: tải cùng lúc với trang. */
  eager?: boolean;
  className?: string;
};

/** Ảnh chụp sẵn từ chính mô hình 3D: hiện ngay khi mở trang, trong lúc khối 3D chưa tải. */
export function StagePoster({ src, width, height, hidden, loading, eager, className }: StagePosterProps) {
  return (
    <div aria-hidden data-loop className={cn("pointer-events-none absolute inset-0 transition-opacity duration-700", hidden && "opacity-0")}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
      <img
        src={src}
        width={width}
        height={height}
        alt=""
        decoding="async"
        loading={eager ? "eager" : "lazy"}
        className={cn("absolute left-1/2 top-0 h-full w-auto max-w-none -translate-x-1/2", className)}
      />
      <span
        className={cn(
          "absolute left-1/2 top-4 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-sky-200/80 bg-white/90 px-3 py-1.5 text-xs font-medium text-ink-soft shadow-sm transition-opacity duration-300",
          loading && !hidden ? "opacity-100" : "opacity-0",
        )}
      >
        <span className={cn("h-3.5 w-3.5 rounded-full border-2 border-sky-200 border-t-accent", loading && !hidden && "animate-spin")} />
        Đang mở mô hình 3D
      </span>
    </div>
  );
}
