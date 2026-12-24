import type { CSSProperties, ReactNode } from "react";

/** Dòng tiêu đề nhô lên khỏi mặt nước khi khối [data-reveal] bao ngoài hiện ra (`emerge` trong app/motion.css). */
export function Emerge({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <span className="emerge-line">
      <span className="part-emerge" style={delay ? ({ "--d": delay } as CSSProperties) : undefined}>
        {children}
      </span>
    </span>
  );
}
