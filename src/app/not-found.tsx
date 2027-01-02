import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";
import { Silk } from "@/components/ui/Silk";
import { Words } from "@/components/ui/Words";
import { NAV_LINKS } from "@/lib/site";

const TITLE = "Trang bạn tìm không tồn tại";

export const metadata: Metadata = {
  title: "Không tìm thấy trang",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="silk -mt-16 pt-16">
      <Silk />
      <div className="wrap flex min-h-[70vh] flex-col justify-center py-20">
        <p className="rise text-body font-semibold text-accent-ink">Lỗi 404</p>
        <h1 aria-label={TITLE} className="rise-words mt-2 text-balance text-title text-navy">
          <Words>{TITLE}</Words>
        </h1>
        <p style={{ "--d": 0.2 } as CSSProperties} className="rise mt-4 max-w-xl text-lead text-ink-soft">
          Đường dẫn có thể đã thay đổi hoặc bị gõ nhầm. Bạn có thể quay lại một trong các trang dưới đây.
        </p>
        <div style={{ "--d": 0.32 } as CSSProperties} className="rise mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-main press min-h-13 px-7 text-body">
            <Home className="h-4 w-4" aria-hidden />
            Về trang chủ
          </Link>
          {NAV_LINKS.filter((l) => l.href !== "/").map((l) => (
            <Link key={l.href} href={l.href} className="btn btn-plain press min-h-13 px-7 text-body">
              {l.label}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
