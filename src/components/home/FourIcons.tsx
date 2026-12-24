import type { ReactNode } from "react";

/** Bốn biểu tượng (nét vẽ theo lucide) tách rời từng chi tiết để tự diễn tả nội dung khi thẻ hiện ra (home.css). */
const Icon = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="ic h-6 w-6" aria-hidden>
    {children}
  </svg>
);

/** Kim tiêm lắc đầu rồi bị gạch đi. */
export const NoNeedle = () => (
  <Icon>
    <g className="ic-needle">
      <path d="m18 2 4 4M17 7l3-3M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5M9 11l4 4M5 19l-3 3M14 4l6 6" />
    </g>
    <path d="M2 2 22 22" className="ic-slash" stroke="var(--color-mist)" strokeWidth={7} pathLength={1} strokeDasharray="1 2" />
    <path d="M2 2 22 22" className="ic-slash" pathLength={1} strokeDasharray="1 2" />
  </Icon>
);

/** Kim đồng hồ tự quay: hệ thống làm việc cả ngày, không cần thao tác. */
export const SelfRunning = () => (
  <Icon>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 12V6" className="ic-minute" />
    <path d="M12 12h4" className="ic-hour" />
  </Icon>
);

/** Đồng xu nhỏ rơi vào ví. */
export const SmallCost = () => (
  <Icon>
    <circle cx="11" cy="8" r="3" className="ic-coin" />
    <g className="ic-wallet">
      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z" fill="var(--color-mist)" />
      <path d="M21 12h-3a2 2 0 0 0 0 4h3" />
    </g>
  </Icon>
);

/** Nhịp theo dõi vẽ liền một nét. */
export const Uninterrupted = () => (
  <Icon>
    <path
      d="M2 12h2.49a2 2 0 0 0 1.92-1.46l2.35-8.36a.25.25 0 0 1 .48 0l5.52 19.64a.25.25 0 0 0 .48 0l2.35-8.36A2 2 0 0 1 19.52 12H22"
      className="ic-beat"
      pathLength={1}
      strokeDasharray="1 2"
    />
  </Icon>
);
