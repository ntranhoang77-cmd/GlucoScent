import { useId } from "react";
import { cn } from "@/lib/cn";

/** Dải sóng dưới tên GlucoScent trên logo, vẽ lại thành nét vector để dùng ở cỡ nào cũng nét. Đặt trên nền xanh đêm. */
export function Ribbon({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden viewBox="36 48 1432 264" fill={`url(#${id})`} className={cn("block", className)}>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="1463" y2="0">
        <stop stopColor="#01cad8" stopOpacity="0.15" />
        <stop offset="0.14" stopColor="#16cbe2" />
        <stop offset="0.34" stopColor="#54b6fb" />
        <stop offset="0.54" stopColor="#7a92f5" />
        <stop offset="0.72" stopColor="#9a64d4" />
        <stop offset="0.86" stopColor="#c8359f" />
        <stop offset="1" stopColor="#e02287" />
      </linearGradient>
      <path d="M40 232C150 130 290 53 450 53 600 53 720 120 820 172 930 228 1020 278 1170 278 1240 278 1290 258 1335 235 1280 275 1190 307 1095 307 960 307 860 245 760 190 650 128 560 88 430 88 290 88 150 150 40 232Z" />
      <path d="M130 295C200 190 310 112 450 112 530 112 590 132 655 160 600 142 550 134 490 134 350 134 220 190 130 295Z" />
      <path d="M820 125C910 178 1020 215 1140 215 1280 215 1390 165 1463 62 1410 185 1300 252 1170 252 1030 252 920 195 820 125Z" />
    </svg>
  );
}
