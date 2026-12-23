import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Trễ nhẹ giữa các phần tử cùng hàng (0–0.5). */
  delay?: number;
  as?: "div" | "li" | "section" | "article";
};

/**
 * Hiện dần khi cuộn tới, chỉ bằng CSS (.reveal trong globals.css) nên không tốn JavaScript.
 * Trình duyệt chưa hỗ trợ hoặc đang bật "giảm chuyển động" thì nội dung hiện sẵn.
 */
export function Reveal({ children, className, delay = 0, as: Tag = "div" }: RevealProps) {
  return (
    <Tag className={cn("reveal", className)} style={delay ? ({ "--d": delay } as CSSProperties) : undefined}>
      {children}
    </Tag>
  );
}
