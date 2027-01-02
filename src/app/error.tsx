"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="sky">
      <div className="wrap flex min-h-[70vh] flex-col justify-center py-20">
        <h1 className="text-balance text-title text-ink">Trang chưa hiển thị được</h1>
        <p className="mt-4 max-w-xl text-lead text-ink-soft">
          Có thể do kết nối mạng không ổn định. Bạn thử lại nhé. Nếu vẫn lỗi, hãy quay về trang chủ.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex min-h-13 items-center gap-2 rounded-full bg-brand px-7 text-body font-semibold text-white transition hover:bg-brand-deep"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            Thử lại
          </button>
          <Link
            href="/"
            className="inline-flex min-h-13 items-center rounded-full border border-slate-200 bg-white px-7 text-body font-semibold text-brand transition hover:border-sky-300"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    </section>
  );
}
