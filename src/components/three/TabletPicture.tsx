"use client";

import { useRef } from "react";
import { Halo } from "./Halo";
import { useSettle } from "./useSettle";

/**
 * Viên nén đứng riêng trong vòng sáng: ảnh chụp sẵn từ chính mô hình 3D, viên hạ xuống theo mực nước rồi nhấp nhô
 * (chuyển động ở app/motion.css). `still`: mô hình 3D đang mở, viên nén dừng lại chờ đổi.
 */
export function TabletPicture({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useSettle(ref, still);

  return (
    <div ref={ref} data-reveal="parts" className="absolute inset-0" suppressHydrationWarning>
      <div className="absolute left-1/2 top-0 aspect-square h-full -translate-x-1/2">
        <Halo scene="tablet" />
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
        <img
          src="/media/vien-rieng-v1.webp"
          srcSet="/media/vien-rieng-v1-nho.webp 468w, /media/vien-rieng-v1.webp 672w"
          sizes="(min-width: 1024px) 330px, (min-width: 640px) 326px, 60vw"
          width={672}
          height={627}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="tablet-body absolute left-[20%] top-[23%] h-[56%] w-[60%] max-w-none"
        />
      </div>
    </div>
  );
}
