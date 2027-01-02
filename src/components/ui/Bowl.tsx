import { cn } from "@/lib/cn";

/** Lòng bồn cầu nhìn từ trên xuống ở đúng mức màu 0–4. Năm hình nằm chung một ảnh, mỗi lần chỉ hiện một ô. */
export function Bowl({ level, className }: { level: number; className?: string }) {
  return (
    <span aria-hidden className={cn("block aspect-square shrink-0 overflow-hidden rounded-inner ring-1 ring-slate-300/80", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
      <img
        src="/media/mau-nuoc-v1.webp"
        width={1200}
        height={240}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
        style={{ objectPosition: `${level * 25}% 50%` }}
      />
    </span>
  );
}
