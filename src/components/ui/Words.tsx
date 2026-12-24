"use client";

import { Fragment, type CSSProperties } from "react";

/**
 * Tách tiêu đề thành từng từ để nổi lên lần lượt (.word trong motion.css).
 * Là client component để dữ liệu kèm trang chỉ mang một câu, không lặp lại từng từ.
 * Đặt `aria-label` là cả câu lên thẻ tiêu đề để trình đọc màn hình đọc liền mạch, không đọc rời từng từ.
 */
export function Words({ children }: { children: string }) {
  return (
    <span aria-hidden>
      {children.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="word">
            <span className="word-in" style={{ "--i": i } as CSSProperties}>
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </span>
  );
}
