import { cn } from "@/lib/cn";

/**
 * Logo GlucoScent. Ảnh gốc do GlucoScent cung cấp (public/brand):
 * - logo-mark: biểu tượng chữ G trên nền tròn (dùng ở cỡ nhỏ: thanh menu, ảnh đại diện trợ lý)
 * - logo-full: logo tròn đầy đủ có tên và khẩu hiệu (dùng ở cỡ lớn: chân trang)
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ, không cần tối ưu ảnh
    <img
      src="/brand/logo-mark.webp"
      alt=""
      width={240}
      height={240}
      decoding="async"
      draggable={false}
      className={cn("logo-mark shrink-0 select-none rounded-full", className ?? "h-9 w-9")}
    />
  );
}

export function LogoBadge({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ, không cần tối ưu ảnh
    <img
      src="/brand/logo-full.webp"
      alt="GlucoScent — Phát hiện sớm, an tâm mỗi ngày"
      width={320}
      height={320}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn("select-none rounded-full", className ?? "h-24 w-24")}
    />
  );
}

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-10 w-10" />
      <span
        className={cn(
          "logo-word text-[1.15rem] font-bold tracking-tight",
          light ? "text-white" : "text-ink",
        )}
      >
        Gluco<span className={light ? "text-sky-200" : "text-brand"}>Scent</span>
      </span>
    </span>
  );
}
