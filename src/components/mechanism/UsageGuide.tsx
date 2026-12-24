"use client";

import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Droplets,
  Eye,
  Focus,
  Hand,
  Play,
  PackageOpen,
  RotateCcw,
  Rotate3d,
  Timer,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { ColorScaleSimulator } from "./ColorScaleSimulator";
import { StagePoster } from "@/components/three/StagePoster";
import { useDeferred3D } from "@/components/three/useDeferred3D";
import { SafePart } from "@/components/ui/SafePart";
import { patient } from "@/lib/patient";
import {
  TIMELINE,
  segment,
  type GuideStep,
  type StepClock,
} from "@/components/three/guideTimeline";
import { COLOR_SCALE } from "@/lib/site";
import { cn } from "@/lib/cn";
import { scrollToElement } from "@/lib/scroll";

const Toilet3DGuide = dynamic(() => patient(() => import("@/components/three/Toilet3DGuide")), { ssr: false });

type StepInfo = {
  id: GuideStep;
  title: string;
  text: string;
  tip?: string;
  icon: ComponentType<{ className?: string }>;
};

const STEPS: StepInfo[] = [
  {
    id: 1,
    title: "Thả viên nén vào két nước",
    text: "Mở nắp két nước và thả trực tiếp 01 viên nén GlucoScent vào góc két nước.",
    tip: "Đặt viên ở góc két, cách xa ống xả để viên tan đều.",
    icon: PackageOpen,
  },
  {
    id: 2,
    title: "Đợi 10 phút & xả nước phủ enzym",
    text: "Đợi 10 phút để viên nén hòa tan ổn định, sau đó nhấn xả nước để lớp enzym phủ đều lòng bồn cầu.",
    icon: Droplets,
  },
  {
    id: 3,
    title: "Đi vệ sinh bình thường & đợi 20–30 giây",
    text: "Đi vệ sinh như bình thường, sau đó đợi khoảng 20–30 giây để phản ứng màu hoàn tất trước khi xả nước.",
    icon: Timer,
  },
  {
    id: 4,
    title: "Quan sát & đối chiếu cột màu",
    text: "So sánh màu nước trong lòng bồn cầu với cột màu đối chiếu đi kèm trong hộp sản phẩm.",
    icon: Eye,
  },
];

const formatClock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

function HudCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/80 bg-white/88 p-3 shadow-sm backdrop-blur-md sm:p-3.5",
        className,
      )}
    >
      {children}
    </div>
  );
}

function CountdownRing({ elapsed }: { elapsed: number }) {
  const total = TIMELINE.step3.simulatedSeconds;
  const radius = 26;
  const circ = 2 * Math.PI * radius;
  const frac = Math.min(1, elapsed / total);
  const windowStart = TIMELINE.step3.readWindowStart / total;
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden>
      <circle cx="32" cy="32" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="5" />
      <circle
        cx="32"
        cy="32"
        r={radius}
        fill="none"
        stroke="#bae6fd"
        strokeWidth="5"
        strokeDasharray={`${circ * (1 - windowStart)} ${circ}`}
        strokeDashoffset={-circ * windowStart}
      />
      <circle
        cx="32"
        cy="32"
        r={radius}
        fill="none"
        stroke="#0B4F8A"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={`${circ * frac} ${circ}`}
      />
    </svg>
  );
}

function StepHud({ step, t, level, onNext }: { step: GuideStep; t: number; level: number; onNext: () => void }) {
  if (step === 1) {
    const s1 = TIMELINE.step1;
    const settled = t >= s1.settledAt;
    return (
      <HudCard className="max-w-[300px]">
        <div className="flex items-start gap-2.5">
          {settled ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
          ) : (
            <PackageOpen className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
          )}
          <div>
            <p className="text-[13px] font-semibold text-ink">
              {t < s1.dropAt ? "Mở nắp két nước" : settled ? "Viên nén đã nằm ổn định" : "Thả 01 viên vào góc két"}
            </p>
            <p className="mt-0.5 text-xs leading-snug text-ink-soft">
              {settled ? "Ở góc két, cách xa ống xả." : "Vách két hiển thị trong suốt để quan sát."}
            </p>
          </div>
        </div>
      </HudCard>
    );
  }

  if (step === 2) {
    const s2 = TIMELINE.step2;
    const waitFrac = segment(t, 0, s2.waitEnd);
    const remaining = 600 * (1 - waitFrac);
    const phase = t < s2.waitEnd ? "wait" : t < s2.coatStart ? "press" : t < s2.doneAt ? "coat" : "done";
    return (
      <HudCard className="w-[210px] sm:w-[260px]">
        <div className="flex items-center gap-3">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-mist text-brand sm:flex">
            {phase === "done" ? <CheckCircle2 className="h-6 w-6 text-emerald-600" aria-hidden /> : <Clock3 className="h-6 w-6" aria-hidden />}
          </div>
          <div className="min-w-0">
            <p className="font-mono text-lg font-semibold tabular-nums tracking-tight text-ink sm:text-xl">
              {phase === "wait" ? formatClock(remaining) : "00:00"}
              <span className="ml-1.5 font-sans text-xs font-medium text-slate-500">/ 10 phút</span>
            </p>
            <p className="text-xs text-ink-soft">
              {phase === "wait" && "Đang chờ viên nén hòa tan ổn định"}
              {phase === "press" && "Nhấn nút xả nước"}
              {phase === "coat" && "Dòng nước đang tráng lớp enzym…"}
              {phase === "done" && "Lớp enzym đã phủ đều lòng bồn cầu"}
            </p>
          </div>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 sm:mt-3">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-300 to-brand"
            style={{ width: `${(phase === "wait" ? waitFrac : 1) * 100}%` }}
          />
        </div>
        <p className="mt-1.5 hidden text-[10px] text-slate-500 sm:block">Mô phỏng tua nhanh thời gian chờ</p>
      </HudCard>
    );
  }

  if (step === 3) {
    const s3 = TIMELINE.step3;
    const elapsed = Math.min(s3.simulatedSeconds, t * s3.speed);
    const remaining = s3.simulatedSeconds - elapsed;
    const done = remaining <= 0;
    const inWindow = elapsed >= s3.readWindowStart;
    return (
      <HudCard className="max-w-[270px] sm:w-[270px]">
        <div className="flex items-center gap-3">
          <div className="relative">
            <CountdownRing elapsed={elapsed} />
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums text-ink">
              {done ? <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-label="Hoàn tất" /> : `${Math.ceil(remaining)}s`}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-ink">
              {done ? "Phản ứng màu hoàn tất" : inWindow ? "Có thể quan sát màu" : "Đang chờ phản ứng màu"}
            </p>
            <p className="mt-0.5 hidden text-xs leading-snug text-ink-soft sm:block">
              Vùng xanh nhạt trên vòng: thời điểm quan sát 20–30 giây.
            </p>
          </div>
        </div>
        {done && (
          <button
            type="button"
            onClick={onNext}
            className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand px-3 text-[13px] font-semibold text-white transition hover:bg-brand-deep"
          >
            Tiếp tục: đối chiếu màu
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        )}
      </HudCard>
    );
  }

  const current = COLOR_SCALE[level];
  return (
    <HudCard className="w-[230px]">
      <div className="flex items-center gap-3">
        <span
          className="h-10 w-10 shrink-0 rounded-xl border border-slate-200 shadow-inner transition-colors duration-500"
          style={{ backgroundColor: current.hex }}
        />
        <div>
          <p className="text-[13px] font-semibold text-ink">{current.name}</p>
          <p className="text-xs text-ink-soft">{level === 0 ? "Màu nước bình thường" : `Mức ${level}/4 · ${current.intensity}`}</p>
        </div>
      </div>
    </HudCard>
  );
}

export function UsageGuide() {
  const [step, setStep] = useState<GuideStep>(1);
  const [level, setLevel] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const [resetViewKey, setResetViewKey] = useState(0);
  const [hudT, setHudT] = useState(0);
  const clock = useRef<StepClock>({ step: 1, t: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const { started, start, broken, giveUp } = useDeferred3D(stageRef);
  const running = visible && ready;

  useEffect(() => {
    clock.current.step = step;
    clock.current.t = 0;
    setHudT(0);
  }, [step, replayKey]);

  // Liên kết sâu tới một bước cụ thể, ví dụ /co-che-san-pham?buoc=4#huong-dan (dùng bởi trợ lý AI).
  useEffect(() => {
    const requested = Number(new URLSearchParams(window.location.search).get("buoc"));
    if (Number.isInteger(requested) && requested >= 1 && requested <= 4) setStep(requested as GuideStep);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Đồng hồ của hoạt ảnh chỉ chạy khi mô hình đã hiện và đang nằm trên màn hình.
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    let lastHud = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      clock.current.t += dt;
      if (now - lastHud > 90 && clock.current.t < 14) {
        lastHud = now;
        setHudT(clock.current.t);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const goTo = useCallback((next: number) => {
    const clamped = Math.min(4, Math.max(1, next)) as GuideStep;
    setStep(clamped);
    // Trên mobile/tablet, sân khấu 3D nằm phía trên danh sách bước → cuộn lên để xem hoạt ảnh.
    const stage = stageRef.current;
    if (!stage || window.matchMedia("(min-width: 1024px)").matches) return;
    const rect = stage.getBoundingClientRect();
    if (rect.top < 96 || rect.bottom > window.innerHeight) scrollToElement(stage);
  }, []);

  return (
    <div className="grid grid-cols-1 gap-6 [overflow-anchor:none] lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-8">
      {/* Sân khấu 3D */}
      <div
        ref={stageRef}
        className="relative aspect-[4/3.6] overflow-hidden rounded-[28px] border border-slate-200/80 bg-gradient-to-b from-surface via-white to-[#eaf1f7] shadow-sm sm:aspect-[4/3] lg:sticky lg:top-36 lg:aspect-auto lg:h-[min(660px,calc(100vh-10.5rem))]"
      >
        <div className="bg-clinical-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <StagePoster hidden={ready} loading={started && !broken}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
          <img
            src="/media/toilet.webp"
            width={800}
            height={727}
            alt=""
            decoding="async"
            loading="lazy"
            className="absolute left-1/2 top-0 h-full w-auto max-w-none -translate-x-1/2"
          />
        </StagePoster>
        {started ? (
          <SafePart onFail={giveUp}>
            <Toilet3DGuide
              className="absolute inset-0"
              step={step}
              level={level}
              clock={clock}
              resetViewKey={resetViewKey}
              onReady={() => setReady(true)}
            />
          </SafePart>
        ) : (
          <button
            type="button"
            onClick={start}
            className="absolute left-1/2 top-1/2 z-10 inline-flex min-h-12 -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-brand px-5 text-sm font-semibold text-white shadow-lg transition hover:bg-brand-deep active:scale-[0.97]"
          >
            <Play className="h-4 w-4" aria-hidden />
            Xem mô phỏng 3D
          </button>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/85 px-3 py-1.5 text-xs font-semibold text-brand shadow-sm backdrop-blur">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[11px] text-white">{step}</span>
            Bước {step}/4
          </span>
          <div className="pointer-events-auto flex gap-1.5">
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/85 px-3 text-xs font-semibold text-ink-soft shadow-sm backdrop-blur transition hover:text-brand"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">Phát lại</span>
              <span className="sr-only sm:hidden">Phát lại hoạt ảnh</span>
            </button>
            <button
              type="button"
              onClick={() => setResetViewKey((k) => k + 1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 bg-white/85 text-ink-soft shadow-sm backdrop-blur transition hover:text-brand"
              aria-label="Căn lại góc nhìn"
              title="Căn lại góc nhìn"
            >
              <Focus className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:p-4">
          <div className="pointer-events-auto origin-bottom-left scale-[0.9] sm:scale-100">
            <div key={step} className="rise-fast">
              <StepHud step={step} t={hudT} level={level} onNext={() => goTo(4)} />
            </div>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-xs font-medium text-ink-soft shadow-sm backdrop-blur sm:inline-flex">
            <Rotate3d className="h-3.5 w-3.5 text-accent" aria-hidden />
            Kéo để xoay
          </span>
        </div>
      </div>

      {/* Các bước */}
      <div className="flex flex-col gap-3">
        <ol className="flex flex-col gap-3">
          {STEPS.map((s) => {
            const active = s.id === step;
            const done = s.id < step;
            const Icon = s.icon;
            return (
              <li
                key={s.id}
                className={cn(
                  "overflow-hidden rounded-2xl border transition-[border-color,box-shadow,background-color] duration-300",
                  active
                    ? "border-sky-300/80 bg-white shadow-sm ring-4 ring-sky-100/70"
                    : "border-slate-200/80 bg-white/70 hover:border-slate-300",
                )}
              >
                <button
                  type="button"
                  onClick={() => goTo(s.id)}
                  aria-expanded={active}
                  aria-controls={`step-panel-${s.id}`}
                  className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left"
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                      active ? "bg-brand text-white" : done ? "bg-mist text-brand" : "bg-surface text-slate-400",
                    )}
                  >
                    {done ? <CheckCircle2 className="h-5 w-5" aria-hidden /> : <Icon className="h-5 w-5" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-accent-ink">Bước {s.id}</span>
                    <span className={cn("block text-[15px] font-semibold leading-snug", active ? "text-ink" : "text-ink-soft")}>
                      {s.title}
                    </span>
                  </span>
                </button>
                <div id={`step-panel-${s.id}`} className="fold" data-open={active} inert={!active}>
                  <div>
                    <div className="px-4 pb-4 sm:pl-[4.375rem]">
                      <p className="text-[15px] leading-relaxed text-ink-soft">{s.text}</p>
                      {s.tip && (
                        <p className="mt-2.5 flex items-start gap-2 rounded-xl bg-surface px-3 py-2 text-[13px] text-ink-soft">
                          <Hand className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                          {s.tip}
                        </p>
                      )}
                      {s.id === 4 && (
                        <div className="mt-3 sm:-ml-[3.375rem]">
                          <ColorScaleSimulator level={level} onChange={setLevel} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-1 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            disabled={step === 1}
            aria-label="Bước trước"
            className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200/80 bg-white px-4 text-sm font-semibold text-ink-soft shadow-sm transition hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            <span className="sm:hidden">Trước</span>
            <span className="hidden sm:inline">Bước trước</span>
          </button>
          <div className="flex gap-1.5" aria-hidden>
            {STEPS.map((s) => (
              <span
                key={s.id}
                className={cn("h-1.5 rounded-full transition-all duration-300", s.id === step ? "w-6 bg-brand" : "w-1.5 bg-slate-300")}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => goTo(step + 1)}
            disabled={step === 4}
            aria-label="Bước tiếp theo"
            className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-brand px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="sm:hidden">Tiếp theo</span>
            <span className="hidden sm:inline">Bước tiếp theo</span>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
