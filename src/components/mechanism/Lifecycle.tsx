"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/cn";
import { FLUSH_STEP, MAX_FLUSHES, remainingShare, stageOf } from "@/lib/lifecycle";
import { TABLET_SPEC } from "@/lib/tablet";
import { useReducedMotion } from "@/lib/useReducedMotion";

const PX_PER_MM = 1.93;

/** Minh họa két nước nhìn nghiêng, viên nén nhỏ dần đều theo số lần xả. */
function TankIllustration({ flushes, animate }: { flushes: number; animate: boolean }) {
  const t = flushes / MAX_FLUSHES;
  const gone = flushes >= MAX_FLUSHES;
  const sx = 0.3 + 0.7 * Math.pow(1 - t, 0.75);
  const sy = 0.18 + 0.82 * Math.pow(1 - t, 0.85);
  // Viên nén: tâm đáy (112, 222), nhìn hơi nghiêng từ trên xuống, vẽ đúng tỉ lệ TABLET_SPEC.
  const cx = 112;
  const by = 222;
  const rx = (TABLET_SPEC.outerDiameterMm / 2) * PX_PER_MM;
  const ry = rx * 0.276;
  const h = TABLET_SPEC.heightMm * PX_PER_MM * 0.96;
  const core = TABLET_SPEC.innerDiameterMm / TABLET_SPEC.outerDiameterMm;
  const top = by - h;

  return (
    <svg viewBox="0 0 360 260" className="h-full w-full" role="img" aria-labelledby="lifecycle-svg-title">
      <title id="lifecycle-svg-title">
        {gone
          ? "Minh họa két nước: viên nén đã tự tiêu hết"
          : `Minh họa két nước: viên nén ở góc két, lần xả thứ ${flushes} trên ${MAX_FLUSHES}`}
      </title>
      <defs>
        <linearGradient id="lc-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0f9ff" />
          <stop offset="1" stopColor="#e0f2fe" />
        </linearGradient>
        <linearGradient id="lc-side" x1="0" x2="1">
          <stop offset="0" stopColor="#e6ebf1" />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe6ee" />
        </linearGradient>
        <clipPath id="lc-tank">
          <rect x="24" y="28" width="312" height="208" rx="22" />
        </clipPath>
      </defs>

      <g clipPath="url(#lc-tank)">
        <rect x="24" y="28" width="312" height="208" fill="#ffffff" />
        <path d="M24 78 Q 66 70 108 78 T 192 78 T 276 78 T 360 78 V 240 H 24 Z" fill="url(#lc-water)" />
        <path d="M24 78 Q 66 70 108 78 T 192 78 T 276 78 T 360 78" fill="none" stroke="#bae6fd" strokeWidth="2" />
        {/* Ống xả ở phía đối diện viên nén */}
        <rect x="262" y="52" width="24" height="190" rx="6" fill="#e2e8f0" />
        <rect x="256" y="46" width="36" height="12" rx="6" fill="#cbd5e1" />
      </g>
      <rect x="24" y="28" width="312" height="208" rx="22" fill="none" stroke="#dbe3ec" strokeWidth="2" />
      <text x="274" y="40" textAnchor="middle" fontSize="11" fontWeight="600" fill="#64748b">
        ống xả
      </text>

      {/* Vòng nước lúc viên nén rơi xuống */}
      <ellipse className="lc-ring" cx={cx} cy={77} rx={40} ry={7} fill="none" stroke="#7dd3fc" strokeWidth={2} />

      {/* Bóng đổ */}
      <ellipse
        className="lc-shade"
        cx={cx}
        cy={by + 4}
        rx={rx * 1.1}
        ry={ry * 0.7}
        fill="#0b2a4a"
        opacity={gone ? 0 : 0.08}
        style={{
          transform: `scale(${sx}, 1)`,
          transformOrigin: `${cx}px ${by + 4}px`,
          transition: animate ? "transform 500ms var(--ease-soft), opacity 500ms" : undefined,
        }}
      />

      {/* Viên nén: nhóm ngoài thả rơi khi khối hiện ra, nhóm trong nhỏ dần theo số lần xả */}
      <g className="lc-drop">
        <g
          style={{
            transform: gone ? "scale(0.2, 0.1)" : `scale(${sx}, ${sy})`,
            transformOrigin: `${cx}px ${by}px`,
            opacity: gone ? 0 : 1,
            transition: animate ? "transform 500ms var(--ease-soft), opacity 500ms" : undefined,
          }}
        >
          <path
            d={`M ${cx - rx} ${top} L ${cx - rx} ${by} A ${rx} ${ry} 0 0 0 ${cx + rx} ${by} L ${cx + rx} ${top} Z`}
            fill="url(#lc-side)"
            stroke="#dbe3ec"
          />
          <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill="#f6f8fa" stroke="#dbe3ec" />
          <ellipse cx={cx} cy={top} rx={rx * core} ry={ry * core} fill="#e3e9f0" />
        </g>
      </g>

      {/* Bọt nhỏ khi viên đang tan */}
      {animate && !gone && flushes > 0 && (
        <g fill="#ffffff" stroke="#bae6fd">
          {[
            [92, 0],
            [118, 0.9],
            [136, 1.7],
            [104, 2.4],
          ].map(([x, delay]) => (
            <circle
              key={x}
              className="lc-bubble"
              cx={x}
              cy={by - h * sy - 6}
              r={3}
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </g>
      )}
    </svg>
  );
}

/** Một viên từ lúc mới thả tới lúc tan hết: kéo thanh trượt hoặc bấm phát. */
export function Lifecycle() {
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
    <div className="rounded-[28px] border border-slate-200/80 bg-gradient-to-b from-surface to-white p-4 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4 px-1">
        <label htmlFor={sliderId} className="text-[17px] font-bold leading-snug text-ink">
          Một viên dùng lên tới {MAX_FLUSHES} lần xả
          <span className="mt-0.5 block text-sm font-normal text-ink-soft">Kéo thanh trượt để xem viên tan dần.</span>
        </label>
        <p aria-hidden className="shrink-0 text-right text-sm tabular-nums text-ink-soft">
          <span className="block text-2xl font-extrabold leading-none tracking-tight text-brand">{flushes}</span>
          <span className="mt-1 block">lần xả, còn {remainingPct}%</span>
        </p>
      </div>

      <div data-loop className="relative mx-auto my-3 aspect-[360/260] w-full max-w-[560px]">
        <TankIllustration flushes={flushes} animate={!reduceMotion} />
        <p aria-hidden className="absolute inset-x-0 bottom-[3%] flex justify-center px-4">
          <span
            key={stage.id}
            className={cn(
              "rise-fast rounded-full border bg-white/95 px-3.5 py-1.5 text-center text-[13px] font-semibold shadow-sm",
              stage.id === "dissolved" ? "border-emerald-200 text-emerald-700" : "border-slate-200/80 text-brand",
            )}
          >
            {stage.label}
          </span>
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-sm transition hover:bg-brand-deep"
          aria-label={playing ? "Tạm dừng" : "Tự chạy từ viên mới tới lúc tan hết"}
        >
          {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="ml-0.5 h-4 w-4" aria-hidden />}
        </button>
        <div className="relative h-11 min-w-0 flex-1">
          <div aria-hidden className="absolute inset-x-[15px] top-1/2 h-2 -translate-y-1/2 rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-gradient-to-r from-sky-300 to-brand" style={{ width: `${pct}%` }} />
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
    </div>
  );
}
