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

const LINK = "inline-flex min-h-9 items-center text-note text-night-ink transition hover:text-white sm:text-ui";

/** Năm ở dòng bản quyền, tự đổi khi sang năm mới. */
async function currentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

/** Chân trang là mặt hộp sản phẩm: xanh đêm, logo đầy đủ, đường kẻ mang màu dải sóng. */
export async function Footer() {
  return (
    <footer className="night">
      <Waterline night className="text-night" />
      <div className="wrap pb-10 pt-14 sm:pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
          <div className="flex max-w-md items-center gap-5 lg:max-w-sm lg:flex-col lg:items-start">
            <LogoBadge className="h-24 w-24 shrink-0 shadow-[0_0_0_1px_rgb(111_227_255/0.35)] lg:h-28 lg:w-28" />
            <p className="text-body text-night-ink">{SITE.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="text-body font-semibold text-white">{col.title}</p>
                <ul className="mt-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {"external" in link ? (
                        <a href={link.href} target="_blank" rel="noreferrer" className={LINK}>
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className={LINK}>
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

        <span aria-hidden className="ribbon-line mt-12 block h-px" />
        <div className="mt-6 flex gap-3 text-note text-night-ink">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-aqua" aria-hidden />
          <p className="max-w-[70ch]">
            <span className="font-semibold text-white">Miễn trừ trách nhiệm y khoa: </span>
            {MEDICAL_DISCLAIMER}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-white/15 pt-6 text-note text-night-ink sm:flex-row sm:items-center sm:justify-between">
          <p>© {await currentYear()} GlucoScent. Bảo lưu mọi quyền.</p>
          <Link href="/chinh-sach-bao-mat" className="inline-flex min-h-6 items-center font-medium transition hover:text-white">
            Chính sách bảo mật
          </Link>
        </div>
      </div>
    </footer>
  );
}
