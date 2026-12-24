"use client";

import Link from "next/link";
import { ArrowRight, MessageCircleQuestion } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Badge } from "@/components/ui/Section";
import { openAssistant } from "@/lib/assistantBus";
import { cn } from "@/lib/cn";
import { LEVEL_GUIDES, SUGAR_LEVELS } from "@/lib/medical";
import { COLOR_SCALE } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

/** Nửa sau lặp lại nửa đầu nên dịch −50% là nối liền mạch. */
const WAVE = "M0 24 C 75 0 125 0 200 24 S 325 48 400 24 S 525 0 600 24 S 725 48 800 24 V 400 H 0 Z";

const BUBBLES = [
  { left: "26%", size: 8, delay: "0s" },
  { left: "44%", size: 5, delay: "1.6s" },
  { left: "61%", size: 10, delay: "0.8s" },
  { left: "74%", size: 6, delay: "2.7s" },
];

const TONE = {
  ok: "border-emerald-200/80 bg-emerald-50/70",
  watch: "border-sky-200/80 bg-mist/50",
  soon: "border-amber-200/80 bg-amber-50/80",
} as const;

/** Tự lướt qua 5 mức một lần khi vừa cuộn tới, để người xem hiểu ngay mà chưa cần chạm. */
const TOUR = [1, 2, 3, 4, 2, 0];

export function WaterDemo() {
  const [level, setLevel] = useState(0);
  const touched = useRef(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const color = COLOR_SCALE[level];
  const guide = LEVEL_GUIDES.find((g) => g.levels.includes(level)) ?? LEVEL_GUIDES[0];

  useEffect(() => {
    const box = boxRef.current;
    if (!box || reduced) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        // Vừa bấm quay lại, hoặc đang đi bằng phím Tab: không tự lướt nữa.
        if (box.closest('[data-shown="now"]')) return;
        let step = 0;
        timer = setInterval(() => {
          if (touched.current || step >= TOUR.length) return clearInterval(timer);
          setLevel(TOUR[step++]);
        }, 1100);
      },
      { threshold: 0.6 },
    );
    observer.observe(box);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [reduced]);

  const choose = (next: number) => {
    touched.current = true;
    setLevel(next);
  };

  return (
    <section aria-labelledby="thu-mau-nuoc" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
      <Reveal className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-[32px] border border-slate-200/80 bg-gradient-to-br from-white via-surface to-mist/60 p-5 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
        <div
          ref={boxRef}
          aria-hidden
          data-loop
          className="water-demo relative mx-auto aspect-square w-full max-w-[340px] rounded-full bg-white p-4 shadow-[0_30px_60px_-30px_rgba(8,58,102,0.45),inset_0_0_0_1px_rgba(226,232,240,0.9)] lg:max-w-[400px]"
          style={{ "--water": color.hex } as CSSProperties}
        >
          <div className="relative h-full w-full overflow-hidden rounded-full bg-gradient-to-b from-[#eef4f9] to-white shadow-[inset_0_10px_30px_rgba(15,23,42,0.12)]">
            <div className="bowl-fill absolute inset-x-0 bottom-0 top-[34%]">
              <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="water-wave opacity-55" style={{ "--speed": "13s", top: "-10px" } as CSSProperties}>
                <path d={WAVE} fill="currentColor" stroke="rgb(11 79 138 / 0.18)" strokeWidth="1.5" />
              </svg>
              <svg viewBox="0 0 800 400" preserveAspectRatio="none" className="water-wave" style={{ "--speed": "8s" } as CSSProperties}>
                <path d={WAVE} fill="currentColor" stroke="rgb(11 79 138 / 0.14)" strokeWidth="1.5" />
              </svg>
              {BUBBLES.map((b) => (
                <span key={b.left} className="water-bubble" style={{ left: b.left, bottom: "8%", width: b.size, height: b.size, animationDelay: b.delay }} />
              ))}
            </div>
            <div className="absolute inset-0 rounded-full shadow-[inset_0_-34px_60px_rgba(8,58,102,0.18),inset_0_0_0_1px_rgba(15,23,42,0.05)]" />
            <div className="absolute left-[16%] top-[12%] h-[16%] w-[30%] -rotate-[28deg] rounded-full bg-white/80 blur-md" />
          </div>
          <p className="absolute inset-x-0 bottom-[16%] text-center">
            <span key={level} className="rise-fast inline-block rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-ink shadow-md">
              {color.name}
            </span>
          </p>
        </div>

        <div className="min-w-0">
          <Badge>Thử ngay</Badge>
          <h2 id="thu-mau-nuoc" className="text-balance mt-4 text-[1.9rem] font-bold leading-[1.12] tracking-tight text-ink sm:text-[2.4rem]">
            Nước trong thì theo dõi tiếp. Nước xanh là lời nhắc sớm.
          </h2>
          <p className="text-pretty mt-3 text-[16px] leading-relaxed text-ink-soft">Kéo thanh màu để xem nước đổi thế nào khi đường trong nước tiểu tăng dần, và nên làm gì ở mỗi mức.</p>

          <div className="relative mt-6">
            <div className="flex h-11 gap-[3px] overflow-hidden rounded-full border border-slate-200/80 bg-slate-100 p-[3px]">
              {COLOR_SCALE.map((c) => (
                <span key={c.level} className="flex-1 first:rounded-l-full last:rounded-r-full" style={{ backgroundColor: c.hex }} />
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={COLOR_SCALE.length - 1}
              step={1}
              value={level}
              onPointerDown={() => (touched.current = true)}
              onChange={(e) => choose(Number(e.target.value))}
              aria-label="Kéo để xem nước đổi màu"
              aria-valuetext={`Mức ${level}: ${color.name}, đường trong nước tiểu ${SUGAR_LEVELS[level].toLowerCase()}`}
              className="scale-range absolute top-0"
              style={{ left: "calc(10% - 15px)", width: "calc(80% + 30px)" }}
            />
          </div>
          <div aria-hidden className="mt-1.5 flex justify-between px-1 text-xs font-medium text-ink-soft">
            <span>Không phát hiện</span>
            <span>Rất nhiều</span>
          </div>

          <div className={cn("mt-4 min-h-[172px] rounded-2xl border p-4 transition-colors duration-500 sm:min-h-[148px]", TONE[guide.tone])}>
            <p className="flex items-start gap-2 text-[15px] font-bold leading-snug text-ink">
              <span aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-slate-300" style={{ backgroundColor: color.hex }} />
              <span>
                Mức {level}/{COLOR_SCALE.length - 1} · Đường trong nước tiểu: {SUGAR_LEVELS[level].toLowerCase()}
              </span>
            </p>
            <ul className="mt-2 space-y-1.5 text-[14px] leading-relaxed text-ink-soft">
              {guide.steps.map((step) => (
                <li key={step} className="flex gap-2">
                  <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {step}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => openAssistant(`Nước ở mức ${level} (${color.name.toLowerCase()}) thì mình nên làm gì?`)}
              className="press inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-brand-deep active:scale-[0.97]"
            >
              <MessageCircleQuestion className="h-4 w-4" aria-hidden />
              Hỏi trợ lý về mức này
            </button>
            <Link
              href="/co-che-san-pham#luu-y"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200/80 bg-white px-5 text-[14px] font-semibold text-brand transition hover:border-sky-300"
            >
              Khi nào kết quả bị sai
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">Mô phỏng minh họa. Màu nước chỉ để tầm soát cảnh báo sớm ban đầu, không thay thế xét nghiệm hay chẩn đoán.</p>
        </div>
      </Reveal>
    </section>
  );
}
