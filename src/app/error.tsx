"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { Silk } from "@/components/ui/Silk";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="silk -mt-16 pt-16">
      <Silk />
      <div className="wrap flex min-h-[70vh] flex-col justify-center py-20">
        <h1 className="text-balance text-title text-navy">Trang chưa hiển thị được</h1>
        <p className="mt-4 max-w-xl text-lead text-ink-soft">
          Có thể do kết nối mạng không ổn định. Bạn thử lại nhé. Nếu vẫn lỗi, hãy quay về trang chủ.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={() => retry()} className="btn btn-main press min-h-13 px-7 text-body">
            <RotateCcw className="h-4 w-4" aria-hidden />
            Thử lại
          </button>
          <Link href="/" className="btn btn-plain press min-h-13 px-7 text-body">
            Về trang chủ
          </Link>
        </div>
      </div>
    </section>
  );
}
