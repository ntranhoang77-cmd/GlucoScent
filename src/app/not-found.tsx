import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";
import { Words } from "@/components/ui/Words";
import { NAV_LINKS } from "@/lib/site";

const TITLE = "Trang bạn tìm không tồn tại.";

export const metadata: Metadata = {
  title: "Không tìm thấy trang",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="bg-clinical-grid relative overflow-hidden">
      <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-5 py-24 text-center sm:px-8">
        <p className="rise rounded-full border border-sky-200/80 bg-mist px-3 py-1 text-xs font-semibold text-brand">Lỗi 404</p>
        <h1 aria-label={TITLE} className="rise-words mt-5 text-balance text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          <Words>{TITLE}</Words>
        </h1>
        <p style={{ "--d": 0.2 } as CSSProperties} className="rise mt-4 max-w-xl text-[16px] leading-relaxed text-ink-soft">
          Đường dẫn có thể đã thay đổi hoặc bị gõ nhầm. Bạn có thể quay lại một trong các trang dưới đây.
        </p>
        <div style={{ "--d": 0.32 } as CSSProperties} className="rise mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white shadow-sm transition hover:bg-brand-deep"
          >
            <Home className="h-4 w-4" aria-hidden />
            Về trang chủ
          </Link>
          {NAV_LINKS.filter((l) => l.href !== "/").map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-slate-200/80 bg-white px-6 text-[15px] font-semibold text-brand shadow-sm transition hover:border-sky-300"
            >
              {l.label}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
