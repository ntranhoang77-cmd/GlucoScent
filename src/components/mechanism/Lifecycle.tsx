"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/cn";
import { FLUSH_STEP, MAX_FLUSHES, remainingShare, stageOf } from "@/lib/lifecycle";
import { useReducedMotion } from "@/lib/useReducedMotion";

/** Bọt khí bay lên từ viên đang tan: [cách trái %, cỡ %, chờ giây] trong khoang nước phía trên viên. */
const BUBBLES = [
  [12, 9, 0],
  [44, 7, 0.9],
  [70, 10, 1.7],
  [28, 6, 2.4],
];

/** Két nước cắt dọc lấy từ video hướng dẫn; viên nén là một ảnh riêng, nhỏ dần đều theo số lần xả. */
function TankPicture({ flushes, animate }: { flushes: number; animate: boolean }) {
  const t = flushes / MAX_FLUSHES;
  const gone = flushes >= MAX_FLUSHES;
  const sx = 0.3 + 0.7 * Math.pow(1 - t, 0.75);
  const sy = 0.18 + 0.82 * Math.pow(1 - t, 0.85);

  return (
    <div
      role="img"
      aria-label={
        gone
          ? "Két nước cắt dọc: viên nén đã tự tiêu hết"
          : `Két nước cắt dọc: viên nén ở góc két, lần xả thứ ${flushes} trên ${MAX_FLUSHES}`
      }
      className="absolute inset-0"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
      <img src="/media/ket-nuoc-v1.webp" width={840} height={840} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full" />

      {/* Vòng nước lúc viên nén rơi xuống */}
      <span className="lc-ring absolute left-[24%] top-[35%] h-[4%] w-[17%] rounded-[50%] border-2 border-sky-300" />

      {/* Viên nén: khung ngoài thả rơi khi khối hiện ra, ảnh trong nhỏ dần theo số lần xả */}
      <div className="lc-drop absolute left-[23.67%] top-[70.33%] h-[14%] w-[18.33%]">
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
        <img
          src="/media/vien-trong-ket-v1.webp"
          width={220}
          height={168}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full max-w-none"
          style={{
            transform: gone ? "scale(0.2, 0.1)" : `scale(${sx}, ${sy})`,
            transformOrigin: "49.5% 91%",
            opacity: gone ? 0 : 1,
            transition: animate ? "transform 500ms var(--ease-soft), opacity 500ms" : undefined,
          }}
        />
      </div>

      {animate && !gone && flushes > 0 && (
        <div className="absolute left-[25%] top-[42%] h-[30%] w-[16%]">
          {BUBBLES.map(([left, size, delay]) => (
            <span
              key={left}
              className="lc-bubble absolute bottom-0 aspect-square rounded-full border border-white/90 bg-white/35"
              style={{ left: `${left}%`, width: `${size}%`, animationDelay: `${delay}s` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** Một viên từ lúc mới thả tới lúc tan hết: kéo thanh trượt hoặc bấm phát. `children`: các ô đứng cạnh hình két nước. */
export function Lifecycle({ children }: { children: ReactNode }) {
  const [flushes, setFlushes] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduceMotion = useReducedMotion();
  const sliderId = useId();
  const stage = stageOf(flushes);
  const pct = (flushes / MAX_FLUSHES) * 100;
  const remainingPct = Math.round(remainingShare(flushes) * 100);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () => setFlushes((n) => Math.min(MAX_FLUSHES, n + FLUSH_STEP)),
      reduceMotion ? 260 : 170,
    );
    return () => window.clearInterval(timer);
  }, [playing, reduceMotion]);

  // Dừng tua khi viên đã tan hết.
  useEffect(() => {
    if (flushes >= MAX_FLUSHES) setPlaying(false);
  }, [flushes]);

  const togglePlay = () => {
    if (playing) return setPlaying(false);
    if (flushes >= MAX_FLUSHES) setFlushes(0);
    setPlaying(true);
  };

  return (
    <div className="grid gap-px overflow-hidden rounded-stage border border-slate-200/80 bg-slate-200/80 lg:grid-cols-3">
      {/* Khung rộng mà chưa tới bố cục máy tính (iPad mở web trong Zalo…): hình bên trái, chữ bên phải, để mỗi mục vừa một màn hình */}
      <Reveal effect="parts" className="bg-white sm:max-lg:grid sm:max-lg:grid-cols-[min(46%,62vh)_minmax(0,1fr)] sm:max-lg:items-center">
        <div data-loop className="relative aspect-square overflow-hidden bg-mist">
          <TankPicture flushes={flushes} animate={!reduceMotion} />
          <p aria-hidden className="absolute right-3 top-3 sm:right-4 sm:top-4">
            <span
              key={stage.id}
              className={cn(
                "rise-fast block rounded-full border bg-white/95 px-3.5 py-1.5 text-mini font-semibold shadow-sm",
                stage.id === "dissolved" ? "border-emerald-200 text-emerald-700" : "border-slate-200/80 text-brand",
              )}
            >
              {stage.label}
            </span>
          </p>
        </div>
        <div className="p-5 sm:p-7">
          <h3 className="text-group text-navy">Tan đều từng chút</h3>
          <p className="mt-2 text-body text-ink-soft">
            Lõi rỗng cho nước chạm cả mặt trong lẫn mặt ngoài, nên lần xả nào viên cũng tan một phần nhỏ như nhau.
          </p>
        </div>
      </Reveal>

      {/* Điện thoại: thanh kéo nằm ngay dưới hình két nước; máy tính: trải dài dưới cả ba hình */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 bg-white p-5 sm:px-7 lg:order-last lg:col-span-3 lg:grid-cols-[auto_minmax(0,1fr)_6rem] lg:gap-x-10 lg:py-6">
        <label htmlFor={sliderId} className="text-balance text-item text-ink">
          Một viên dùng lên tới {MAX_FLUSHES} lần xả
          <span className="block text-note font-normal text-ink-soft">Kéo để xem viên tan dần.</span>
        </label>
        <div className="order-last col-span-2 flex items-center gap-3 lg:order-none lg:col-span-1">
          <button
            type="button"
            onClick={togglePlay}
            className="btn btn-main h-12 w-12 shrink-0"
            aria-label={playing ? "Tạm dừng" : "Tự chạy từ viên mới tới lúc tan hết"}
          >
            {playing ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="ml-0.5 h-5 w-5" aria-hidden />}
          </button>
          <div className="relative h-11 min-w-0 flex-1">
            <div aria-hidden className="absolute inset-x-[15px] top-1/2 h-2 -translate-y-1/2 rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-linear-to-r from-[#35a9f4] to-brand" style={{ width: `${pct}%` }} />
            </div>
            <input
              id={sliderId}
              type="range"
              min={0}
              max={MAX_FLUSHES}
              step={FLUSH_STEP}
              value={flushes}
              onChange={(e) => {
                setPlaying(false);
                setFlushes(Number(e.target.value));
              }}
              aria-valuetext={`${flushes} lần xả, viên còn khoảng ${remainingPct}%. ${stage.label}`}
              className="scale-range relative"
            />
          </div>
        </div>
        <p aria-hidden className="whitespace-nowrap text-right text-note tabular-nums text-ink-soft">
          <span className="block text-group text-brand">{flushes} lần xả</span>
          còn {remainingPct}%
        </p>
      </div>

      {children}
    </div>
  );
}
