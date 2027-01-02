"use client";

import { useRef } from "react";
import { Halo } from "./Halo";
import { useSettle } from "./useSettle";

/** Khung ảnh chiếm khoảng này bề ngang màn hình, để trình duyệt tự chọn ảnh to hay nhỏ. */
const sizes = (share: number) => `(min-width: 1024px) ${Math.round(660 * share)}px, ${Math.round(100 * share)}vw`;

/**
 * Hộp và viên nén đứng trong vòng sáng: ảnh chụp sẵn từ chính mô hình 3D (TabletScene.tsx), mỗi vật một lớp
 * nên viên nén hạ xuống rồi nhấp nhô được trước khi mô hình 3D mở ra. Khung chứa phải đúng tỉ lệ 7 : 6.
 * `still`: mô hình 3D đang mở, viên nén dừng lại chờ đổi. `lazy`: nằm dưới màn hình đầu, cuộn gần tới mới tải.
 */
export function ProductPicture({ still = false, lazy }: { still?: boolean; lazy?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useSettle(ref, still);

  return (
    <div ref={ref} data-reveal="parts" className="absolute inset-0" suppressHydrationWarning>
      <Halo scene="box" />
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
      <img
        src="/media/hop-v2.webp"
        srcSet="/media/hop-v2-nho.webp 525w, /media/hop-v2.webp 875w"
        sizes={sizes(0.625)}
        width={875}
        height={870}
        alt=""
        loading={lazy ? "lazy" : undefined}
        fetchPriority={lazy ? undefined : "high"}
        decoding="async"
        className="absolute left-[3%] top-[8.5%] h-[72.5%] w-[62.5%] max-w-none"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
      <img
        src="/media/vien-v1.webp"
        srcSet="/media/vien-v1-nho.webp 361w, /media/vien-v1.webp 602w"
        sizes={sizes(0.43)}
        width={602}
        height={600}
        alt=""
        loading={lazy ? "lazy" : undefined}
        decoding="async"
        className="tablet-body absolute left-[54%] top-[37%] h-[50%] w-[43%] max-w-none"
      />
    </div>
  );
}
