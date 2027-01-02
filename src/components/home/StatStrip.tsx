import type { CSSProperties } from "react";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading, Split } from "@/components/ui/Section";
import { Waterline } from "@/components/ui/Waterline";

// Mỗi số liệu gắn với nguồn công bố (xem SOURCES bên dưới). Cập nhật cả hai khi có số liệu mới.
// `people`: hình minh họa "mấy trong 10 người", để ai cũng hình dung được con số phần trăm.
const STATS: Array<{ prefix: string; value: number; suffix: string; label: string; source: number; people?: number }> = [
  { prefix: "~", value: 7, suffix: " triệu", label: "người Việt Nam đang sống chung với bệnh tiểu đường", source: 1 },
  { prefix: "~", value: 60, suffix: "%", label: "người mắc chưa được chẩn đoán", source: 2, people: 6 },
  { prefix: ">", value: 55, suffix: "%", label: "người bệnh đã có biến chứng", source: 1, people: 5.5 },
];

const SOURCES = [
  {
    id: 1,
    text: "Thống kê của Bộ Y tế (tính đến năm 2023), dẫn theo Báo Thanh tra",
    href: "https://thanhtra.com.vn/an-sinh-AFA9C5670/tre-hoa-nguoi-mac-dai-thao-duong-thuc-trang-dang-bao-dong--C308A6DB6.html",
  },
  {
    id: 2,
    text: "Bệnh viện Nội tiết Trung ương, dẫn theo VietnamPlus",
    href: "https://www.vietnamplus.vn/ty-le-nguoi-mac-dai-thao-duong-chua-duoc-chan-doan-van-o-muc-cao-post1148304.vnp",
  },
];

const Person = () => (
  <svg viewBox="0 0 12 23" fill="currentColor" className="absolute inset-0 h-full w-full">
    <circle cx="6" cy="3.6" r="3.1" />
    <path d="M1 13.2C1 10.3 3.1 8.2 6 8.2s5 2.1 5 5V21a1.4 1.4 0 0 1-1.4 1.4H2.4A1.4 1.4 0 0 1 1 21z" />
  </svg>
);

/** Mười người xếp hàng, tô đậm đúng số người mà con số phần trăm nói tới. */
function People({ count, delay }: { count: number; delay: number }) {
  return (
    <span aria-hidden className="mt-4 flex gap-[7px]">
      {Array.from({ length: 10 }, (_, i) => {
        const share = Math.min(1, Math.max(0, count - i));
        return (
          <span key={i} className="relative block h-[31px] w-4 text-sky-200">
            <Person />
            {share > 0 && (
              <span
                className="part-pop absolute inset-0 text-brand"
                style={{ "--d": delay + i * 0.07, clipPath: share < 1 ? `inset(0 ${(1 - share) * 100}% 0 0)` : undefined } as CSSProperties}
              >
                <Person />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

export function StatStrip() {
  return (
    <section aria-labelledby="boi-canh" className="relative border-b border-slate-200/80 bg-surface">
      <Waterline className="text-surface" />
      <Split className="wrap section-y lg:grid-rows-[auto_1fr]">
        <SectionHeading
          id="boi-canh"
          title="Bệnh tiểu đường thường được phát hiện muộn"
          description="Tiểu đường thường diễn tiến âm thầm. Nhận ra dấu hiệu sớm thì kịp đi khám sớm."
        />
        <dl className="lg:row-span-2">
          {STATS.map((s, i) => (
            <Reveal
              key={s.label}
              effect="parts"
              className="grid gap-x-8 gap-y-2 border-t border-slate-200 py-6 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[15rem_minmax(0,1fr)] sm:py-8"
            >
              <dt className="text-item font-medium text-ink sm:order-2 sm:self-center">
                {s.label}
                <sup className="ml-0.5 text-[11px] font-semibold text-accent-ink">
                  <a href={`#nguon-${s.source}`} aria-label={`Nguồn ${s.source}`} className="hover:underline">
                    [{s.source}]
                  </a>
                </sup>
                {s.people && <People count={s.people} delay={0.3 + i * 0.1} />}
              </dt>
              <dd className="order-first text-display leading-none text-brand sm:self-center">
                {s.prefix}
                <CountUp to={s.value} delay={0.2 + i * 0.1} />
                <span className="text-[0.62em]">{s.suffix}</span>
              </dd>
            </Reveal>
          ))}
        </dl>
        <ol className="space-y-1 self-end text-mini text-slate-500">
          {SOURCES.map((src) => (
            <li key={src.id} id={`nguon-${src.id}`}>
              [{src.id}]{" "}
              <a href={src.href} target="_blank" rel="noopener noreferrer" className="underline decoration-slate-300 underline-offset-2 hover:text-brand">
                {src.text}
              </a>
            </li>
          ))}
        </ol>
      </Split>
    </section>
  );
}
