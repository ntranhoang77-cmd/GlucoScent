import { cacheLife } from "next/cache";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { LogoBadge } from "./Logo";
import { Waterline } from "@/components/ui/Waterline";
import { MEDICAL_DISCLAIMER, SITE } from "@/lib/site";

const COLUMNS = [
  {
    title: "Khám phá",
    links: [
      { href: "/", label: "Tổng quan" },
      { href: "/#thanh-tich", label: "Thành tích" },
      { href: "/co-che-san-pham#san-pham", label: "Sản phẩm 3D" },
      { href: "/co-che-san-pham#co-che", label: "Cách hoạt động" },
    ],
  },
  {
    title: "Sử dụng",
    links: [
      { href: "/#video-huong-dan", label: "Video hướng dẫn" },
      { href: "/co-che-san-pham#huong-dan", label: "Hướng dẫn 4 bước 3D" },
      { href: "/co-che-san-pham#luu-y", label: "Lưu ý khi đọc kết quả" },
      { href: "/hoi-dap-dang-ky#cau-hoi", label: "Câu hỏi thường gặp" },
    ],
  },
  {
    title: "Đồng hành",
    links: [
      { href: "/hoi-dap-dang-ky#hoi-dap", label: "Hỏi trợ lý AI" },
      { href: "/hoi-dap-dang-ky#dang-ky", label: "Đặt trước bộ trải nghiệm" },
      { href: SITE.zaloOaUrl, label: "Zalo OA GlucoScent", external: true },
    ],
  },
] as const;

/** Năm ở dòng bản quyền, tự đổi khi sang năm mới. */
async function currentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export async function Footer() {
  return (
    <footer className="relative bg-surface">
      <Waterline className="text-surface" />
      <div className="wrap pb-10 pt-14 sm:pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
          <div className="max-w-sm">
            <LogoBadge />
            <p className="mt-4 text-body text-ink-soft">{SITE.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="text-body font-semibold text-ink">{col.title}</p>
                <ul className="mt-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {"external" in link ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-9 items-center text-note text-ink-soft transition hover:text-brand sm:text-ui"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className="inline-flex min-h-9 items-center text-note text-ink-soft transition hover:text-brand sm:text-ui">
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex gap-3 border-t border-slate-200 pt-6 text-note text-ink-soft">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
          <p className="max-w-[70ch]">
            <span className="font-semibold text-ink">Miễn trừ trách nhiệm y khoa: </span>
            {MEDICAL_DISCLAIMER}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-slate-200 pt-6 text-note text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {await currentYear()} GlucoScent. Bảo lưu mọi quyền.</p>
          <Link href="/chinh-sach-bao-mat" className="inline-flex min-h-6 items-center font-medium text-ink-soft transition hover:text-brand">
            Chính sách bảo mật
          </Link>
        </div>
      </div>
    </footer>
  );
}
