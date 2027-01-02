"use client";

import { Camera } from "lucide-react";
import { Bowl } from "@/components/ui/Bowl";
import { PHOTO_PRIVACY } from "@/lib/assistant";
import { openPhotoReader } from "@/lib/assistantBus";
import { COLOR_SCALE } from "@/lib/site";

/** Lối vào tính năng đọc màu từ ảnh, đặt cạnh khung trò chuyện; kết quả hiện trong khung trò chuyện. */
export function PhotoCard() {
  return (
    <section aria-labelledby="quet-anh" className="rounded-stage border border-slate-200/80 bg-white p-5 sm:p-6">
      <div aria-hidden className="grid grid-cols-5 gap-2">
        {COLOR_SCALE.map((c) => (
          <Bowl key={c.level} level={c.level} className="w-full" />
        ))}
      </div>
      <h2 id="quet-anh" className="mt-5 text-group text-navy">
        Quét màu nước từ ảnh
      </h2>
      <p className="mt-1 text-body text-ink-soft">Trợ lý tự tìm vùng nước rồi so với 5 mức màu. {PHOTO_PRIVACY}</p>
      <button
        type="button"
        onClick={openPhotoReader}
        className="btn btn-plain press mt-4 min-h-12 w-full px-6 text-ui sm:w-auto"
      >
        <Camera className="h-5 w-5" aria-hidden />
        Chụp hoặc chọn ảnh
      </button>
    </section>
  );
}
