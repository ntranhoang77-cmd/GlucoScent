"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-5 py-24 text-center sm:px-8">
      <p className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">Đã có lỗi xảy ra</p>
      <h1 className="mt-5 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        Trang chưa hiển thị được.
      </h1>
      <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
        Có thể do kết nối mạng không ổn định. Vui lòng thử lại — nếu lỗi vẫn tiếp diễn, hãy quay về trang chủ.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white shadow-sm transition hover:bg-brand-deep"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          Thử lại
        </button>
        <Link
          href="/"
          className="inline-flex min-h-12 items-center rounded-full border border-slate-200/80 bg-white px-6 text-[15px] font-semibold text-brand shadow-sm transition hover:border-sky-300"
        >
          Về trang chủ
        </Link>
      </div>
    </section>
  );
}
