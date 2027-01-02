import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Bốn biểu tượng (nét vẽ theo lucide) tách rời từng chi tiết để tự diễn tả nội dung khi thẻ hiện ra (home.css).
 * Mỗi chi tiết chuyển động là một <svg> riêng xếp chồng lên nhau: card đồ họa tự dời cả lớp hình,
 * còn nếu dời nét vẽ bên trong một <svg> chung thì trình duyệt phải tính lại bố cục ở từng khung hình.
 * Nét trắng trên đĩa xanh (.orb); chỗ cần che nét bên dưới thì tô đúng màu xanh ở giữa đĩa.
 */
const Icon = ({ children }: { children: ReactNode }) => (
  <span className="relative block h-9 w-9 shrink-0 sm:h-10 sm:w-10" aria-hidden>
    {children}
  </span>
);

const Part = ({ className, children }: { className?: string; children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("absolute inset-0 h-full w-full", className)}
  >
    {children}
  </svg>
);

/** Kim tiêm lắc đầu rồi bị gạch đi. */
export const NoNeedle = () => (
  <Icon>
    <Part className="ic-needle">
      <path d="m18 2 4 4M17 7l3-3M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5M9 11l4 4M5 19l-3 3M14 4l6 6" />
    </Part>
    <Part>
      <path d="M2 2 22 22" className="ic-slash" stroke="#176fd6" strokeWidth={6} pathLength={1} strokeDasharray="1 2" />
      <path d="M2 2 22 22" className="ic-slash" pathLength={1} strokeDasharray="1 2" />
    </Part>
  </Icon>
);

/** Kim đồng hồ tự quay: hệ thống làm việc cả ngày, không cần thao tác. */
export const SelfRunning = () => (
  <Icon>
    <Part>
      <circle cx="12" cy="12" r="10" />
    </Part>
    <Part className="ic-minute">
      <path d="M12 12V6" />
    </Part>
    <Part className="ic-hour">
      <path d="M12 12h4" />
    </Part>
  </Icon>
);

/** Đồng xu nhỏ rơi vào ví. */
export const SmallCost = () => (
  <Icon>
    <Part className="ic-coin">
      <circle cx="11" cy="8" r="3" />
    </Part>
    <Part className="ic-wallet">
      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z" fill="#1262cb" />
      <path d="M21 12h-3a2 2 0 0 0 0 4h3" />
    </Part>
  </Icon>
);

/** Nhịp theo dõi vẽ liền một nét. */
export const Uninterrupted = () => (
  <Icon>
    <Part>
      <path
        d="M2 12h2.49a2 2 0 0 0 1.92-1.46l2.35-8.36a.25.25 0 0 1 .48 0l5.52 19.64a.25.25 0 0 0 .48 0l2.35-8.36A2 2 0 0 1 19.52 12H22"
        className="ic-beat"
        pathLength={1}
        strokeDasharray="1 2"
      />
    </Part>
  </Icon>
);
