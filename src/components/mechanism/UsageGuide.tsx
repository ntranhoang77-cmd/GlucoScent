"use client";

import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Focus,
  PackageOpen,
  Play,
  RotateCcw,
  Rotate3d,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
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
import { cn } from "@/lib/cn";
import { scrollToElement } from "@/lib/scroll";

const Toilet3DGuide = dynamic(() => patient(() => import("@/components/three/Toilet3DGuide")), { ssr: false });

type StepInfo = {
  id: GuideStep;
  /** Tên bước, giống trong video hướng dẫn. */
  name: string;
  title: string;
  text: string;
};

const STEPS: StepInfo[] = [
  {
    id: 1,
    name: "Lắp đặt",
    title: "Thả viên nén vào két nước",
    text: "Mở nắp két, đặt 01 viên ở góc, cách xa ống xả.",
  },
  {
    id: 2,
    name: "Kích hoạt",
    title: "Đợi 10 phút rồi xả nước",
    text: "Lần xả đầu tiên phủ lớp enzym khắp lòng bồn cầu.",
  },
  {
    id: 3,
    name: "Sinh hoạt",
    title: "Đi vệ sinh bình thường, đợi 30\u00a0giây đến 1\u00a0phút",
    text: "Chưa xả vội, để màu kịp hiện rõ.",
  },
  {
    id: 4,
    name: "Nhận diện",
    title: "Đối chiếu màu nước với cột màu",
    text: "Cột màu đi kèm trong hộp. Xem xong mới xả nước.",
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
        "rounded-box border border-slate-200/80 bg-white/92 p-3.5 shadow-sm backdrop-blur-md sm:p-4",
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
        stroke="#0b4aa8"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={`${circ * frac} ${circ}`}
      />
    </svg>
  );
}

function StepHud({ step, t, onNext }: { step: GuideStep; t: number; onNext: () => void }) {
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
            <p className="text-note font-semibold text-ink">
              {t < s1.dropAt ? "Mở nắp két nước" : settled ? "Viên nén đã nằm ổn định" : "Thả 01 viên vào góc két"}
            </p>
            {!settled && <p className="mt-0.5 text-mini text-ink-soft">Vách két trong suốt để dễ nhìn.</p>}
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
      <HudCard className="w-[220px] sm:w-[290px]">
        <div className="flex items-center gap-3">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-mist text-brand sm:flex">
            {phase === "done" ? <CheckCircle2 className="h-6 w-6 text-emerald-600" aria-hidden /> : <Clock3 className="h-6 w-6" aria-hidden />}
          </div>
          <div className="min-w-0">
            <p className="text-lg font-bold tabular-nums text-ink sm:text-xl">
              {phase === "wait" ? formatClock(remaining) : "00:00"}
              <span className="ml-1.5 text-mini font-medium text-slate-500">/ 10 phút</span>
            </p>
            <p className="text-mini text-ink-soft">
              {phase === "wait" && "Đang chờ viên nén hòa tan ổn định"}
              {phase === "press" && "Nhấn nút xả nước"}
              {phase === "coat" && "Dòng nước đang tráng lớp enzym…"}
              {phase === "done" && "Lớp enzym đã phủ đều lòng bồn cầu"}
            </p>
          </div>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 sm:mt-3">
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${(phase === "wait" ? waitFrac : 1) * 100}%` }}
          />
        </div>
        <p className="mt-2 hidden text-mini text-slate-500 sm:block">Mô phỏng tua nhanh thời gian chờ</p>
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
      <HudCard className="max-w-[290px] sm:w-[290px]">
        <div className="flex items-center gap-3">
          <div className="relative">
            <CountdownRing elapsed={elapsed} />
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums text-ink">
              {done ? <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-label="Hoàn tất" /> : `${Math.ceil(remaining)}s`}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-note font-semibold text-ink">
              {done ? "Phản ứng màu hoàn tất" : inWindow ? "Có thể quan sát màu" : "Đang chờ phản ứng màu"}
            </p>
            <p className="mt-0.5 hidden text-mini text-ink-soft sm:block">
              Vùng xanh nhạt trên vòng: lúc nhìn màu, từ 30 giây đến 1 phút.
            </p>
          </div>
        </div>
        {done && (
          <button
            type="button"
            onClick={onNext}
            className="btn btn-main mt-3 min-h-10 w-full px-4 text-note"
          >
            Tiếp tục: đối chiếu màu
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        )}
      </HudCard>
    );
  }

  // Bước 4: mức màu đang chọn đã hiện ở cột màu bên cạnh.
  return null;
}

export function UsageGuide() {
  const [step, setStep] = useState<GuideStep>(1);
  const [level, setLevel] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const [resetViewKey, setResetViewKey] = useState(0);
  const [hudT, setHudT] = useState<number>(TIMELINE.step1.posterAt);
  const clock = useRef<StepClock>({ step: 1, t: TIMELINE.step1.posterAt });
  /** Đồng hồ đã chạy lần nào chưa. */
  const played = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const { started, start, broken, giveUp } = useDeferred3D(stageRef);
  const running = visible && ready;

  useEffect(() => {
    // Lần đầu: bước 1 đi tiếp từ khoảnh khắc trong ảnh chờ. Phát lại hoặc đổi bước thì diễn từ đầu.
    const from = step === 1 && !played.current ? TIMELINE.step1.posterAt : 0;
    clock.current.step = step;
    clock.current.t = from;
    setHudT(from);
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
      // Khung hình đầu có thể mang mốc giờ sớm hơn `last` một chút
      const dt = Math.min(0.1, Math.max(0, now - last) / 1000);
      last = now;
      clock.current.t += dt;
      if (now - lastHud > 90 && clock.current.t < 14) {
        lastHud = now;
        setHudT(clock.current.t);
      }
      raf = requestAnimationFrame(loop);
    };
    // Lần đầu: đứng yên cho ảnh chờ tan hết, rồi viên mới rơi.
    const fade = window.setTimeout(
      () => {
        played.current = true;
        last = performance.now();
        raf = requestAnimationFrame(loop);
      },
      played.current ? 0 : 700,
    );
    return () => {
      window.clearTimeout(fade);
      cancelAnimationFrame(raf);
    };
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
    <div className="grid grid-cols-1 gap-4 [overflow-anchor:none] lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5">
      {/* Sân khấu 3D */}
      <div
        ref={stageRef}
        className="stage aspect-[4/3.6] rounded-stage [--disc-y:52%] [--disc:88%] sm:aspect-[4/3] max-lg:max-h-[58vh] max-lg:w-full lg:sticky lg:top-36 lg:aspect-auto lg:h-[min(660px,calc(100vh-10.5rem))]"
      >
        <StagePoster hidden={ready} loading={started && !broken} corner>
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
          <img
            src="/media/toilet-v3.webp"
            width={1200}
            height={1000}
            alt=""
            decoding="async"
            loading="lazy"
            // Cỡ ảnh theo đúng khoảng lùi của camera ở từng tỉ lệ khung (CameraRig trong Toilet3DGuide.tsx)
            className="absolute left-1/2 top-0 h-full w-auto max-w-none -translate-x-1/2 scale-[1.183] [@container(max-aspect-ratio:0.9)]:scale-100 [@container(min-aspect-ratio:1.2)]:scale-[1.42]"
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
            className="btn btn-main absolute left-1/2 top-1/2 z-10 min-h-13 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap px-6 text-body"
          >
            <Play className="h-4 w-4" aria-hidden />
            Xem mô phỏng 3D
          </button>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
          <span className="inline-flex h-10 items-center rounded-full border border-slate-200/80 bg-white/90 px-4 text-note font-semibold text-brand shadow-sm">Bước {step}/4</span>
          <div className="rise-fast pointer-events-auto flex gap-1.5" hidden={!ready}>
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/90 px-3.5 text-note font-semibold text-ink-soft shadow-sm backdrop-blur transition hover:text-brand"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Phát lại</span>
              <span className="sr-only sm:hidden">Phát lại hoạt ảnh</span>
            </button>
            <button
              type="button"
              onClick={() => setResetViewKey((k) => k + 1)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 bg-white/90 text-ink-soft shadow-sm backdrop-blur transition hover:text-brand"
              aria-label="Căn lại góc nhìn"
              title="Căn lại góc nhìn"
            >
              <Focus className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:p-4" hidden={!started}>
          <div className="pointer-events-auto origin-bottom-left scale-[0.9] sm:scale-100">
            <div key={step} className="rise-fast">
              <StepHud step={step} t={hudT} onNext={() => goTo(4)} />
            </div>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/90 px-3.5 py-2 text-mini font-medium text-ink-soft shadow-sm backdrop-blur sm:inline-flex">
            <Rotate3d className="h-4 w-4 text-accent" aria-hidden />
            Kéo để xoay
          </span>
        </div>
      </div>

      {/* Các bước: chữ luôn hiện đủ, bước đang xem được tô nền */}
      <div className="flex flex-col overflow-hidden rounded-stage border border-slate-200/80 bg-white lg:min-h-[min(660px,calc(100vh-10.5rem))]">
        <ol className="flex flex-1 flex-col divide-y divide-slate-200/80">
          {STEPS.map((s) => {
            const active = s.id === step;
            return (
              <li key={s.id} className={cn("relative flex flex-1 flex-col transition-colors duration-300", active ? "bg-mist/50" : "hover:bg-surface")}>
                <span
                  aria-hidden
                  className={cn("absolute inset-y-0 left-0 w-1 bg-linear-to-b from-[#35a9f4] to-[#0b3fa4] transition-opacity duration-300", active ? "opacity-100" : "opacity-0")}
                />
                <button
                  type="button"
                  onClick={() => goTo(s.id)}
                  aria-current={active ? "step" : undefined}
                  className="flex w-full flex-1 items-center gap-4 px-5 py-4 text-left sm:px-6"
                >
                  <span className="tile h-11 w-11 text-lg">{s.id}</span>
                  <span className="min-w-0">
                    <span className="block text-note font-semibold text-accent-ink">
                      <span className="sr-only">Bước {s.id}: </span>
                      {s.name}
                    </span>
                    <span className="block text-balance text-item text-navy">{s.title}</span>
                    <span className="mt-0.5 block text-ui text-ink-soft">{s.text}</span>
                  </span>
                </button>
                {s.id === 4 && (
                  <div className="fold" data-open={active} inert={!active}>
                    <div>
                      <div className="px-5 pb-5 sm:px-6">
                        <ColorScaleSimulator level={level} onChange={setLevel} />
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <div className="grid grid-cols-[3rem_1fr] gap-3 border-t border-slate-200/80 p-4 min-[360px]:grid-cols-[2fr_3fr] sm:px-6">
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            disabled={step === 1}
            aria-label="Bước trước"
            className="btn btn-plain min-h-12 whitespace-nowrap px-4 text-ui"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
            <span className="max-[359px]:hidden">Trước</span>
          </button>
          <button
            type="button"
            onClick={() => goTo(step + 1)}
            disabled={step === 4}
            aria-label="Bước tiếp theo"
            className="btn btn-main min-h-12 whitespace-nowrap px-4 text-ui"
          >
            Bước tiếp theo
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
