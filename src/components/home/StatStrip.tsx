"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";

// Mỗi số liệu gắn với nguồn công bố (xem SOURCES bên dưới). Cập nhật cả hai khi có số liệu mới.
const STATS = [
  { prefix: "~", value: 7, suffix: " triệu", label: "người Việt Nam đang sống chung với bệnh tiểu đường", source: 1 },
  { prefix: "~", value: 60, suffix: "%", label: "người mắc chưa được chẩn đoán", source: 2 },
  { prefix: ">", value: 55, suffix: "%", label: "người bệnh đã có biến chứng", source: 1 },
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

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(to);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, to, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, to]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}

export function StatStrip() {
  return (
    <section aria-labelledby="boi-canh" className="border-y border-slate-200/80 bg-surface">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <Reveal className="max-w-2xl">
          <h2 id="boi-canh" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-[1.9rem]">
            Vì sao cần tầm soát thụ động tại nhà?
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">
            Tiểu đường thường diễn tiến âm thầm. Một thói quen theo dõi nhẹ nhàng mỗi ngày giúp gia đình nhận biết dấu
            hiệu sớm hơn để chủ động thăm khám.
          </p>
        </Reveal>
        <dl className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-200/80 sm:grid-cols-3">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08} className="bg-white p-6 sm:p-8">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <p className="text-[2.6rem] font-extrabold leading-none tracking-tight text-brand sm:text-5xl">
                  {s.prefix}
                  <CountUp to={s.value} />
                  <span className="text-[0.62em] font-bold">{s.suffix}</span>
                </p>
                <p className="mt-3 text-[15px] leading-snug text-ink-soft">
                  {s.label}
                  <sup className="ml-0.5 text-[11px] font-semibold text-accent-ink">
                    <a href={`#nguon-${s.source}`} aria-label={`Nguồn ${s.source}`} className="hover:underline">
                      [{s.source}]
                    </a>
                  </sup>
                </p>
              </dd>
            </Reveal>
          ))}
        </dl>
        <ol className="mt-4 space-y-1 text-xs leading-relaxed text-slate-500">
          {SOURCES.map((src) => (
            <li key={src.id} id={`nguon-${src.id}`}>
              [{src.id}]{" "}
              <a href={src.href} target="_blank" rel="noopener noreferrer" className="underline decoration-slate-300 underline-offset-2 hover:text-brand">
                {src.text}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
