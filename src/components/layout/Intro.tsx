import type { CSSProperties } from "react";

/** Mép sóng: nửa sau lặp lại nửa đầu nên dịch −50% là nối liền. */
const CREST = "M0 30 C 100 4 200 4 300 30 S 500 56 600 30 S 800 4 900 30 S 1100 56 1200 30 V 62 H 0 Z";

const BUBBLES = [
  { left: "14%", size: 10, delay: 0 },
  { left: "27%", size: 6, delay: 0.16 },
  { left: "41%", size: 8, delay: 0.3 },
  { left: "63%", size: 12, delay: 0.08 },
  { left: "76%", size: 6, delay: 0.24 },
  { left: "88%", size: 9, delay: 0.02 },
];

/**
 * Cảnh mở web: màn nước cùng logo, rồi nước rút xuống để lộ trang và logo bay về đúng chỗ trên thanh điều hướng.
 * Chỉ hiện khi lib/motionBoot.ts bật `data-intro`; toàn bộ chuyển động là CSS (motion.css) nên không chờ JavaScript.
 */
export function Intro() {
  return (
    <div aria-hidden className="intro">
      <div className="intro-sea">
        <svg viewBox="0 0 1200 62" preserveAspectRatio="none" className="intro-crest" data-back>
          <path d={CREST} fill="currentColor" />
        </svg>
        <svg viewBox="0 0 1200 62" preserveAspectRatio="none" className="intro-crest">
          <path d={CREST} fill="currentColor" />
        </svg>
        <div className="intro-depth">
          {BUBBLES.map((b) => (
            <span key={b.left} style={{ left: b.left, width: b.size, height: b.size, "--d": b.delay } as CSSProperties} />
          ))}
        </div>
      </div>
      <span className="intro-ring" />
      <span className="intro-ring" data-second />
      <div className="intro-mark">
        <span>
          {/* eslint-disable-next-line @next/next/no-img-element -- cùng ảnh logo ở thanh điều hướng, không tải thêm */}
          <img src="/brand/logo-mark.webp" alt="" width={240} height={240} decoding="async" />
        </span>
      </div>
    </div>
  );
}
