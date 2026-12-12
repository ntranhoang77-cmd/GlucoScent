"use client";

import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, BellRing, Droplets, Leaf, PackageOpen, Pause, Play, type LucideIcon } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { COST_PER_DAY, CYCLE_DAYS, FLUSHES, STAGES, flushRange, stageOf, type StageId } from "@/lib/lifecycle";
import { SITE, formatVnd } from "@/lib/site";
import { cn } from "@/lib/cn";

const STAGE_ICONS: Record<StageId, LucideIcon> = {
  start: PackageOpen,
  active: Droplets,
  reminder: BellRing,
  dissolved: Leaf,
};

/** Minh họa két nước nhìn nghiêng, viên nén nhỏ dần theo ngày. */
function TankIllustration({ day, animate }: { day: number; animate: boolean }) {
  const t = day / CYCLE_DAYS;
  const gone = day >= CYCLE_DAYS;
  const sx = 0.3 + 0.7 * Math.pow(1 - t, 0.75);
  const sy = 0.18 + 0.82 * Math.pow(1 - t, 0.85);
  // Viên nén: tâm đáy (112, 222), bán kính 58 × 16, cao 56 (tỉ lệ lõi 24/72 = 1/3).
  const cx = 112;
  const by = 222;
  const rx = 58;
  const ry = 16;
  const h = 56;
  const top = by - h;

  return (
    <svg viewBox="0 0 360 260" className="h-full w-full" role="img" aria-labelledby="lifecycle-svg-title">
      <title id="lifecycle-svg-title">
        {gone
          ? "Minh họa két nước: viên nén đã tự tiêu hết"
          : `Minh họa két nước: viên nén ở góc két, ngày ${day} trên ${CYCLE_DAYS}`}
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

      {/* Bóng đổ */}
      <ellipse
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

      {/* Viên nén */}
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
        <ellipse cx={cx} cy={top} rx={rx / 3} ry={ry / 3} fill="#e3e9f0" />
      </g>

      {/* Bọt nhỏ khi viên đang tan */}
      {animate && !gone && day > 0 && (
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

export function Lifecycle() {
  const [day, setDay] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduceMotion = useReducedMotion() ?? false;
  const sliderId = useId();
  const stage = stageOf(day);
  const flushes = flushRange(day);
  const pct = (day / CYCLE_DAYS) * 100;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setDay((d) => Math.min(CYCLE_DAYS, d + 1)), reduceMotion ? 260 : 170);
    return () => window.clearInterval(timer);
  }, [playing, reduceMotion]);

  // Dừng tua khi tới cuối chu kỳ.
  useEffect(() => {
    if (day >= CYCLE_DAYS) setPlaying(false);
  }, [day]);

  const togglePlay = () => {
    if (playing) return setPlaying(false);
    if (day >= CYCLE_DAYS) setDay(0);
    setPlaying(true);
  };

  const flushText = day === 0 ? "0" : `~${flushes.min}–${flushes.max}`;
  const valueText =
    day === 0
      ? "Bắt đầu: thả viên mới"
      : `Ngày ${day} trên ${CYCLE_DAYS}, khoảng ${flushes.min} đến ${flushes.max} lần xả, ${stage.title.toLowerCase()}`;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
      {/* Sân khấu minh họa */}
      <div className="flex flex-col rounded-[28px] border border-slate-200/80 bg-gradient-to-b from-surface to-white p-4 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-brand shadow-sm">
            <span className="tabular-nums">{day === 0 ? "Bắt đầu" : `Ngày ${day}/${CYCLE_DAYS}`}</span>
          </span>
          <span className="rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200/80">
            Hình ảnh minh họa
          </span>
        </div>

        <div className="relative mx-auto my-3 aspect-[360/260] w-full max-w-[520px] lg:my-auto lg:py-4">
          <TankIllustration day={day} animate={!reduceMotion} />
          {day >= CYCLE_DAYS && (
            <div className="absolute inset-x-0 bottom-[12%] flex justify-center px-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/95 px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm">
                <Leaf className="h-4 w-4" aria-hidden />
                Đã tự tiêu sinh học · Zero Medical Waste
              </span>
            </div>
          )}
        </div>

        <div className="mt-1 flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-sm transition hover:bg-brand-deep"
            aria-label={playing ? "Tạm dừng tua nhanh" : "Tua nhanh 30 ngày"}
          >
            {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="ml-0.5 h-4 w-4" aria-hidden />}
          </button>
          <div className="min-w-0 flex-1">
            <label htmlFor={sliderId} className="sr-only">
              Số ngày sử dụng viên nén
            </label>
            <div className="relative h-11">
              <div aria-hidden className="absolute inset-x-[15px] top-1/2 h-2 -translate-y-1/2 rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-gradient-to-r from-sky-300 to-brand" style={{ width: `${pct}%` }} />
              </div>
              <input
                id={sliderId}
                type="range"
                min={0}
                max={CYCLE_DAYS}
                step={1}
                value={day}
                onChange={(e) => {
                  setPlaying(false);
                  setDay(Number(e.target.value));
                }}
                aria-valuetext={valueText}
                className="scale-range relative"
              />
            </div>
            <div aria-hidden className="flex justify-between px-[3px] text-[11px] font-medium text-slate-500">
              <span>Bắt đầu</span>
              <span>Ngày 15</span>
              <span>Ngày 30</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chỉ số & các mốc */}
      <div>
        <dl className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <dt className="text-xs font-medium text-ink-soft">Lần xả ước tính</dt>
            <dd className="mt-1 whitespace-nowrap text-xl font-extrabold tabular-nums tracking-tight text-brand sm:text-2xl">{flushText}</dd>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <dt className="text-xs font-medium text-ink-soft">Chi phí trung bình</dt>
            <dd className="mt-1 whitespace-nowrap text-xl font-extrabold tracking-tight text-brand sm:text-2xl">
              ≈ {formatVnd(COST_PER_DAY)}
              <span className="text-sm font-semibold text-ink-soft">/ngày</span>
            </dd>
          </div>
        </dl>

        <ol className="mt-4 space-y-2.5">
          {STAGES.map((s) => {
            const Icon = STAGE_ICONS[s.id];
            const active = s.id === stage.id;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setDay(s.from);
                  }}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition sm:p-4",
                    active
                      ? "border-sky-300 bg-mist/60 shadow-sm"
                      : "border-slate-200/80 bg-white hover:border-sky-200 hover:bg-surface",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition",
                      active ? "bg-brand text-white" : "bg-mist text-brand",
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-[15px] font-bold text-ink">{s.title}</span>
                      <span className="text-xs font-semibold text-accent-ink">{s.when}</span>
                    </span>
                    <span className={cn("mt-1 block text-sm leading-relaxed text-ink-soft", !active && "max-lg:hidden")}>{s.text}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Số lần xả ước tính theo mức trung bình {FLUSHES.min}–{FLUSHES.max} lần cho mỗi viên; thực tế tùy thói quen sinh hoạt
          của gia đình. Chi phí tính theo giá khoảng {formatVnd(SITE.pricePerMonth)}/tháng.
        </p>
        <Link
          href="/hoi-dap-dang-ky#dang-ky"
          className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-deep"
        >
          Đăng ký nhắc lịch thay viên qua Zalo OA
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
