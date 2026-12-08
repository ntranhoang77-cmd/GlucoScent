import { cn } from "@/lib/cn";

/** Chữ G cách điệu: vòng tròn rỗng lõi (gợi viên nén nhìn từ trên) + giọt chỉ thị màu. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("h-8 w-8", className)}>
      <rect width="32" height="32" rx="9" fill="#0B4F8A" />
      <path
        d="M22.2 10.6a8 8 0 1 0 1.8 5.4h-6.6"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23.4" cy="8.6" r="1.9" fill="#7DD3FC" />
    </svg>
  );
}

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span
        className={cn(
          "text-[1.15rem] font-bold tracking-tight",
          light ? "text-white" : "text-ink",
        )}
      >
        Gluco<span className={light ? "text-sky-200" : "text-brand"}>Scent</span>
      </span>
    </span>
  );
}
