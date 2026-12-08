"use client";

import dynamic from "next/dynamic";

/** Nạp mô hình viên nén chỉ ở trình duyệt (WebGL), tránh lỗi hydration. */
export const TabletViewer = dynamic(() => import("./GlucoScentTablet3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-[13px] font-medium text-slate-500">
      Đang tải mô hình 3D…
    </div>
  ),
});
