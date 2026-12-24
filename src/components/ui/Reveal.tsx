import type { CSSProperties, ReactNode } from "react";

/**
 * Cách một khối hiện ra khi cuộn tới (kiểu dáng ở app/motion.css):
 * - `surface`: nổi lên (mặc định)            - `zoom`: khung lớn tiến lại gần
 * - `pop`: bật nhẹ                            - `cascade`: từng phần tử con hiện lần lượt theo `--n` của nó
 * - `drain`: lớp nước phủ thẻ rút xuống       - `fill`: nước màu thương hiệu dâng đầy khung
 * - `parts`: khối đứng yên, chỉ các chi tiết bên trong chuyển động: .part (nổi lên), .part-pop (bật nhẹ),
 *   .part-emerge (tiêu đề nhô lên khỏi mặt nước), Words (từng từ) và biểu tượng
 */
export type RevealEffect = "surface" | "zoom" | "pop" | "cascade" | "drain" | "fill" | "parts";

type RevealProps = {
  children?: ReactNode;
  className?: string;
  effect?: RevealEffect;
  /** Trễ (giây) so với lúc cuộn tới, để các thẻ cạnh nhau hiện lần lượt (điện thoại tự rút ngắn). */
  delay?: number;
  as?: "div" | "li" | "ul" | "ol" | "dl" | "section" | "article";
  style?: CSSProperties;
};

/** Khối hiện ra khi cuộn tới. Kịch bản ở lib/motionBoot.ts đặt `data-shown` nên không chờ React. */
export function Reveal({ children, className, effect = "surface", delay = 0, as: Tag = "div", style }: RevealProps) {
  return (
    <Tag
      data-reveal={effect}
      className={className}
      style={delay ? ({ ...style, "--d": delay } as CSSProperties) : style}
      suppressHydrationWarning
    >
      {children}
    </Tag>
  );
}
