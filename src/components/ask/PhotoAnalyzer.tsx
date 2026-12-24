"use client";

import { Camera, Check, Droplet, ImagePlus, Loader2, Pipette, RotateCcw, ScanLine, ShieldCheck, SunMedium, Timer, TriangleAlert, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type DragEvent, type MouseEvent } from "react";
import {
  CONFIDENCE_TEXT,
  MAX_LEVEL,
  NOTE_TEXT,
  combineShots,
  estimateWhite,
  readWaterColor,
  rgbToCss,
  sampleRegion,
  type ColorReading,
  type Confidence,
  type RGB,
  type RegionSample,
  type TestResult,
} from "@/lib/colorAnalysis";
import { NOT_BLOOD_SUGAR, SITUATIONS, adviceFor, type SituationId } from "@/lib/medical";
import { syncScrollLock } from "@/lib/scrollLock";
import { COLOR_SCALE } from "@/lib/site";
import { detectWater } from "@/lib/waterDetect";
import { cn } from "@/lib/cn";
import { ScaleStrip } from "./ScaleStrip";

/** Cạnh dài nhất của ảnh sau khi thu nhỏ: đủ chi tiết để đọc màu, nhẹ cho điện thoại. */
const MAX_SIDE = 1280;
const MAX_FILE_MB = 25;

type Point = { x: number; y: number };
type Size = { width: number; height: number };
type Tool = "water" | "white";
type Phase = "empty" | "loading" | "ready";
type Region = Point & { rx: number; ry: number };
type Shot = { id: number; reading: ColorReading };

export type PhotoResult = { test: TestResult; situations: SituationId[] };

/**
 * Các ảnh của lần thử gần nhất, chỉ giữ mức màu trong bộ nhớ trang (không giữ ảnh, tải lại trang là mất).
 * Nhờ vậy đóng rồi mở lại hộp thoại để chụp lại vẫn tính là cùng một lần thử.
 */
const TEST_WINDOW_MS = 10 * 60 * 1000;
let lastTest: { shots: Shot[]; situations: SituationId[]; at: number } | null = null;
const recentTest = () => (lastTest && Date.now() - lastTest.at < TEST_WINDOW_MS ? lastTest : null);
let photoCounter = 0;

const TIPS = [
  { icon: Timer, text: "Chụp trong khoảng 20–30 giây sau khi đi vệ sinh, trước khi xả nước." },
  { icon: SunMedium, text: "Bật đèn phòng và tắt đèn flash để tránh lóa sáng." },
  { icon: ScanLine, text: "Chụp từ trên xuống, để vùng nước ở giữa và lấy cả phần sứ trắng xung quanh." },
];

const CONFIDENCE_STYLE: Record<Confidence, string> = {
  high: "bg-emerald-100 text-emerald-800",
  medium: "bg-sky-100 text-sky-800",
  low: "bg-amber-100 text-amber-900",
};

/** Bán kính vùng lấy màu quanh điểm chạm (điểm ảnh). */
const sampleRadius = ({ width, height }: Size) => Math.max(6, Math.round(Math.min(width, height) * 0.025));

/** Điểm người dùng chạm làm "sứ trắng" phải sáng, gần như không màu và không ngả xanh (tránh chạm nhầm vào nước). */
function looksLikeCeramic(sample: RegionSample) {
  const [r, g, b] = sample.color;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return sample.used >= 12 && max >= 90 && (max - min) / max <= 0.45 && !(b > r && (b - r) / max > 0.15);
}

/** Khung vùng nước đang được đọc hoặc điểm sứ trắng người dùng chọn. `found`: vùng do máy tự quét ra, hiện sau vệt quét. */
function Marker({ region, size, kind, found }: { region: Region; size: Size; kind: Tool; found?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute min-h-7 min-w-7 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-white",
        kind === "water"
          ? "shadow-[0_0_0_2px_var(--color-brand),0_2px_10px_rgba(15,23,42,0.45)]"
          : "border-dashed shadow-[0_0_0_2px_rgba(15,23,42,0.6)]",
        found && "scan-found",
      )}
      style={{
        left: `${(region.x / size.width) * 100}%`,
        top: `${(region.y / size.height) * 100}%`,
        width: `${((2 * region.rx) / size.width) * 100}%`,
        height: `${((2 * region.ry) / size.height) * 100}%`,
      }}
    />
  );
}

type Props = {
  onClose: () => void;
  onResult: (result: PhotoResult) => void;
};

/**
 * Hộp thoại đọc màu nước từ ảnh: chụp/chọn ảnh → tự quét vùng nước → so với thang 5 mức → hướng dẫn theo tình huống.
 * Chụp nhiều ảnh trong cùng một lần thử thì gộp lại thành một kết quả chung.
 * Ảnh chỉ được vẽ lên canvas ngay trên trình duyệt; không tải lên máy chủ, không lưu lại.
 */
export function PhotoAnalyzer({ onClose, onResult }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const pickRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixelsRef = useRef<ImageData | null>(null);
  const photoIdRef = useRef(0);

  const [phase, setPhase] = useState<Phase>("empty");
  const [error, setError] = useState<string | null>(null);
  const [size, setSize] = useState<Size | null>(null);
  const [manual, setManual] = useState(false);
  const [tool, setTool] = useState<Tool>("water");
  const [white, setWhite] = useState<{ color: RGB; region: Region | null } | null>(null);
  const [water, setWater] = useState<{ sample: RegionSample; region: Region; auto: boolean } | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [shots, setShots] = useState<Shot[]>(() => recentTest()?.shots ?? []);
  const [situations, setSituations] = useState<SituationId[]>(() => recentTest()?.situations ?? []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      syncScrollLock();
      pickRef.current?.focus();
    }
    const canvas = canvasRef.current;
    const photoId = photoIdRef;
    return () => {
      // Rời trang khi hộp thoại còn mở (vuốt quay lại) thì đóng hẳn, nếu không lúc trở lại sẽ kẹt.
      dialog?.close();
      syncScrollLock();
      // Bỏ ảnh khỏi bộ nhớ.
      photoId.current = 0;
      pixelsRef.current = null;
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
    };
  }, []);

  const test = useMemo(() => combineShots(shots.map((s) => s.reading)), [shots]);

  useEffect(() => {
    lastTest = shots.length ? { shots, situations, at: Date.now() } : null;
  }, [shots, situations]);

  // Đọc xong vùng nước: cuộn vừa đủ để thấy thẻ kết quả (màn hình điện thoại thấp).
  useEffect(() => {
    const body = bodyRef.current;
    const card = resultRef.current;
    if (!water || !body || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reveal = () => {
      const b = body.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      if (c.bottom <= b.bottom) return;
      body.scrollBy({ top: Math.max(0, Math.min(c.bottom - b.bottom + 12, c.top - b.top - 12)), behavior: reduce ? "auto" : "smooth" });
    };
    // Ảnh vừa quét: đợi vệt quét chạy hết ảnh đã.
    const timer = window.setTimeout(reveal, water.auto && !reduce ? 850 : 0);
    return () => window.clearTimeout(timer);
  }, [water]);

  const close = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open || "closing" in dialog.dataset) return;
    dialog.dataset.closing = "";
    // Chờ hộp thoại trượt đi rồi mới đóng hẳn (khớp với .sheet[data-closing] trong motion.css).
    window.setTimeout(() => dialog.close(), dialog.getAnimations().length ? 230 : 0);
  };
  const chooseFile = () => fileRef.current?.click();

  async function loadFile(file: File | undefined) {
    if (!file) return;
    if (file.type && !file.type.startsWith("image/")) {
      setError("Tệp này không phải ảnh. Hãy chọn ảnh chụp lòng bồn cầu.");
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`Ảnh quá lớn (tối đa ${MAX_FILE_MB} MB). Hãy chụp lại hoặc chọn ảnh khác.`);
      return;
    }

    const id = ++photoCounter;
    photoIdRef.current = id;
    setPhase("loading");
    setError(null);
    setHint(null);
    setWater(null);
    setWhite(null);
    setManual(false);
    setTool("water");

    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      if (id !== photoIdRef.current) return;

      const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const width = Math.max(1, Math.round(img.naturalWidth * scale));
      const height = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d", { willReadFrequently: true });
      if (!canvas || !ctx) throw new Error("Canvas không khả dụng");
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      const pixels = ctx.getImageData(0, 0, width, height);
      pixelsRef.current = pixels;

      setSize({ width, height });
      setPhase("ready");
      const scan = detectWater(pixels.data, width, height);
      const ceramic = scan ? scan.white : estimateWhite(pixels.data, width, height);
      setWhite(ceramic && { color: ceramic, region: null });
      if (scan) {
        setWater({ sample: scan.sample, region: scan, auto: true });
        record(id, scan.sample, ceramic);
      } else {
        setManual(true);
        setHint("Chưa nhận ra vùng nước trong ảnh này. Hãy chạm vào giữa vùng nước, hoặc chụp lại từ trên xuống.");
      }
    } catch {
      if (id !== photoIdRef.current) return;
      pixelsRef.current = null;
      setSize(null);
      setPhase("empty");
      setError("Không mở được ảnh này. Hãy chụp lại hoặc chọn ảnh định dạng JPG/PNG.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /** Ghi (hoặc thay) kết quả của một ảnh trong lần thử hiện tại. */
  function record(id: number, sample: RegionSample, ceramic: RGB | null) {
    const shot: Shot = { id, reading: readWaterColor(sample, ceramic) };
    setShots((prev) => (prev.some((s) => s.id === id) ? prev.map((s) => (s.id === id ? shot : s)) : [...prev, shot]));
  }

  function startNewTest() {
    photoIdRef.current = 0;
    pixelsRef.current = null;
    setShots([]);
    setSituations([]);
    setWater(null);
    setWhite(null);
    setHint(null);
    setPhase("empty");
  }

  function pick(point: Point, mode: Tool) {
    const pixels = pixelsRef.current;
    if (!pixels) return;
    const radius = sampleRadius(pixels);
    const region: Region = { ...point, rx: radius, ry: radius };
    const sample = sampleRegion(pixels.data, pixels.width, pixels.height, point.x, point.y, radius);
    if (!sample) return;

    if (mode === "white") {
      if (!looksLikeCeramic(sample)) {
        setHint("Điểm này chưa giống sứ trắng. Hãy chạm vào phần sứ trắng sáng, ngoài vùng nước, không bị bóng đổ hay lóa sáng.");
        return;
      }
      setWhite({ color: sample.color, region });
      setTool("water");
      setHint(water ? null : "Đã cân bằng màu. Giờ hãy chạm vào giữa vùng nước.");
      if (water) record(photoIdRef.current, water.sample, sample.color);
      return;
    }
    if (sample.used < 12) {
      // Gần như toàn bộ vùng chạm bị lóa sáng hoặc quá tối → không đoán mức màu.
      setHint("Vùng này bị lóa sáng hoặc quá tối nên không đọc được màu. Hãy chạm vào chỗ nước khác.");
      return;
    }
    setWater({ sample, region, auto: false });
    record(photoIdRef.current, sample, white?.color ?? null);
    setHint(null);
  }

  const onCanvasClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const pixels = pixelsRef.current;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!pixels || !rect.width || !rect.height) return;
    pick(
      {
        x: ((e.clientX - rect.left) / rect.width) * pixels.width,
        y: ((e.clientY - rect.top) / rect.height) * pixels.height,
      },
      tool,
    );
  };

  const toggleSituation = (id: SituationId) =>
    setSituations((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const onDrop = (e: DragEvent<HTMLDialogElement>) => {
    e.preventDefault();
    void loadFile(e.dataTransfer.files[0]);
  };

  const submit = () => {
    if (!test) return;
    onResult({ test, situations });
    close();
  };

  const advice = test && adviceFor(test.level, situations);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        // Bấm hủy ở cửa sổ chọn ảnh cũng phát ra sự kiện này: không phải muốn đóng hộp thoại.
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        close();
      }}
      onClose={(e) => {
        syncScrollLock();
        // Đóng rồi được mở lại ngay (React chạy hiệu ứng hai lần khi phát triển) thì không tính là đóng.
        if (!e.currentTarget.open) onClose();
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      aria-labelledby="photo-analyzer-title"
      aria-describedby="photo-analyzer-desc"
      className="sheet m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-white p-0 text-ink backdrop:bg-slate-900/60 open:flex open:flex-col sm:m-auto sm:h-auto sm:max-h-[calc(100dvh-3rem)] sm:max-w-xl sm:rounded-[28px] sm:shadow-2xl"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist text-brand">
            <Camera className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 id="photo-analyzer-title" className="text-[15px] font-bold text-ink">
              Quét màu nước từ ảnh
            </h2>
            <p id="photo-analyzer-desc" className="text-xs text-ink-soft">
              Tự nhận vùng nước · ảnh không rời máy của bạn
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Đóng"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-soft transition hover:bg-surface hover:text-ink"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
        {phase !== "ready" && (
          <>
            <div className="rounded-2xl border-2 border-dashed border-sky-200 bg-mist/40 px-5 py-6 text-center">
              {phase === "loading" ? (
                <p role="status" className="flex items-center justify-center gap-2 py-8 text-sm font-medium text-ink-soft">
                  <Loader2 className="h-5 w-5 animate-spin text-brand" aria-hidden />
                  Đang quét màu nước…
                </p>
              ) : (
                <>
                  <ImagePlus className="mx-auto h-8 w-8 text-brand" aria-hidden />
                  <p className="mt-2 text-[15px] font-semibold text-ink">Chụp hoặc chọn ảnh lòng bồn cầu</p>
                  <p className="text-pretty mt-1 text-[13px] leading-relaxed text-ink-soft">
                    Trợ lý tự tìm vùng nước, so với thang 5 mức và cho biết đường trong nước tiểu ở mức nào.
                  </p>
                  <button
                    ref={pickRef}
                    type="button"
                    onClick={chooseFile}
                    className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-deep"
                  >
                    <Camera className="h-4 w-4" aria-hidden />
                    Chụp hoặc chọn ảnh
                  </button>
                </>
              )}
            </div>
            {test && phase === "empty" && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-mist/60 px-3.5 py-2.5 text-[13px] text-brand-deep">
                <span>
                  Lần thử này đã có {test.shots} ảnh (mức {test.level}). Ảnh tiếp theo sẽ được gộp chung.
                </span>
                <button type="button" onClick={startNewTest} className="min-h-9 font-semibold underline underline-offset-2">
                  Bắt đầu lần thử mới
                </button>
              </div>
            )}
            {error && (
              <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[13px] text-amber-900">
                {error}
              </p>
            )}
            <p className="mt-5 text-sm font-semibold text-ink">Để đọc màu chính xác hơn</p>
            <ul className="mt-2.5 space-y-2.5">
              {TIPS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex gap-3 text-[13px] leading-relaxed text-ink-soft">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface text-brand ring-1 ring-slate-200/80">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="pt-1">{text}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        <div hidden={phase !== "ready"}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] leading-relaxed text-ink-soft">
              {manual
                ? tool === "water"
                  ? "Chạm vào giữa vùng nước trong lòng bồn cầu."
                  : "Chạm vào phần sứ trắng sáng, ngoài vùng nước."
                : "Đã tự quét vùng nước (khung tròn). Sai vùng thì chạm vào đúng chỗ nước."}
            </p>
            {!manual && (
              <button
                type="button"
                onClick={() => setManual(true)}
                className="min-h-9 shrink-0 rounded-full px-2 text-[13px] font-semibold text-accent-ink transition hover:text-brand"
              >
                Chỉnh tay
              </button>
            )}
          </div>
          {manual && (
            <div role="group" aria-label="Chọn vùng cần chạm trên ảnh" className="mt-2 inline-flex rounded-full border border-slate-200/80 bg-surface p-1">
              {(
                [
                  ["water", Droplet, "Vùng nước"],
                  ["white", Pipette, "Sứ trắng"],
                ] as const
              ).map(([value, Icon, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={tool === value}
                  onClick={() => {
                    setTool(value);
                    setHint(null);
                  }}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition",
                    tool === value ? "bg-white text-brand shadow-sm ring-1 ring-slate-200/80" : "text-ink-soft hover:text-ink",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {label}
                </button>
              ))}
            </div>
          )}

          <div
            className="relative mx-auto mt-3 overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200 [--photo-max-h:32dvh] sm:[--photo-max-h:36vh]"
            style={
              size
                ? {
                    width: `min(100%, calc(var(--photo-max-h) * ${(size.width / size.height).toFixed(4)}))`,
                    aspectRatio: `${size.width} / ${size.height}`,
                  }
                : undefined
            }
          >
            <canvas
              ref={canvasRef}
              onClick={onCanvasClick}
              role="img"
              aria-label="Ảnh bạn đã chọn. Vùng nước được tự quét; chạm vào ảnh để chọn vùng khác."
              className={cn("absolute inset-0 block h-full w-full touch-manipulation", tool === "white" ? "cursor-cell" : "cursor-crosshair")}
            />
            {size && white?.region && <Marker region={white.region} size={size} kind="white" />}
            {size && water && <Marker region={water.region} size={size} kind="water" found={water.auto} />}
            <span aria-hidden className="scan-beam" />
          </div>

          {hint && (
            <p role="status" className="mt-2 rounded-xl border border-sky-200 bg-mist/60 px-3.5 py-2.5 text-[13px] text-brand-deep">
              {hint}
            </p>
          )}

          <div ref={resultRef} aria-live="polite" className="mt-3">
            {test && advice ? (
              <div
                className={cn(
                  "rounded-2xl border p-4",
                  water?.auto && "scan-result",
                  test.level > 0 ? "border-amber-200/80 bg-amber-50/60" : "border-emerald-200/80 bg-emerald-50/50",
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="h-12 w-12 shrink-0 rounded-xl shadow-inner ring-1 ring-slate-300/70"
                    style={{ backgroundColor: rgbToCss(test.color) }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-ink-soft">Đường trong nước tiểu</p>
                    <p className="text-lg font-bold leading-tight text-ink">{advice.sugar}</p>
                    <p className="text-[13px] text-ink-soft">
                      Mức {test.level}/{MAX_LEVEL} · {COLOR_SCALE[test.level].name}
                    </p>
                  </div>
                  <span className={cn("shrink-0 self-start rounded-full px-2.5 py-1 text-[11px] font-semibold", CONFIDENCE_STYLE[test.confidence])}>
                    Tin cậy: {CONFIDENCE_TEXT[test.confidence]}
                  </span>
                </div>
                <ScaleStrip position={test.position} className="mt-3.5" />

                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                  {shots.map((shot, i) => (
                    <span key={shot.id} className="inline-flex items-center gap-1 rounded-full bg-white py-0.5 pl-2.5 pr-1 font-medium text-ink ring-1 ring-slate-200">
                      Ảnh {i + 1}: mức {Math.round(shot.reading.position)}
                      <button
                        type="button"
                        onClick={() => setShots((prev) => prev.filter((x) => x.id !== shot.id))}
                        aria-label={`Bỏ ảnh ${i + 1} khỏi lần thử`}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-slate-500 hover:bg-surface hover:text-ink"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    </span>
                  ))}
                  {test.shots > 1 && (
                    <span className={cn("inline-flex items-center gap-1 font-semibold", test.consistent ? "text-emerald-700" : "text-amber-800")}>
                      {test.consistent ? <Check className="h-4 w-4" aria-hidden /> : <TriangleAlert className="h-4 w-4" aria-hidden />}
                      {test.consistent ? "Đồng nhất" : "Lệch nhau, hãy chụp thêm một ảnh"}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={startNewTest}
                    className="ml-auto inline-flex min-h-8 items-center gap-1 rounded-full px-1.5 font-semibold text-accent-ink hover:text-brand"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    Lần thử mới
                  </button>
                </div>

                <fieldset className="mt-4">
                  <legend className="text-[13px] font-semibold text-ink">Bạn có đang trong tình huống nào không?</legend>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {SITUATIONS.map(({ id, label }) => {
                      const on = situations.includes(id);
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleSituation(id)}
                          className={cn(
                            "min-h-8 rounded-full border px-3 py-1 text-[13px] font-medium transition",
                            on ? "border-brand bg-brand text-white" : "border-slate-200 bg-white text-ink-soft hover:border-sky-300 hover:text-brand",
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <p className="mt-4 text-[13px] font-semibold text-ink">{advice.title}</p>
                <ul className="mt-1.5 space-y-1.5 text-[13px] leading-relaxed text-ink-soft">
                  {[
                    ...advice.cautions.map((c) => ({ key: c.id, text: c.text, warn: true })),
                    ...advice.steps.map((text) => ({ key: text, text, warn: false })),
                    ...test.notes.map((note) => ({ key: note, text: NOTE_TEXT[note], warn: true })),
                  ].map((item) => (
                    <li key={item.key} className="flex gap-2">
                      <span aria-hidden className={cn("mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full", item.warn ? "bg-amber-500" : "bg-sky-500")} />
                      {item.text}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">{NOT_BLOOD_SUGAR}</p>
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-slate-300 px-4 py-5 text-center text-[13px] text-slate-500">
                Chạm vào vùng nước trên ảnh để xem mức màu.
              </p>
            )}
          </div>
        </div>

        <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-snug text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
          Ảnh chỉ được xử lý trên máy của bạn, không tải lên máy chủ và không được lưu lại.
        </p>
      </div>

      {phase === "ready" && (
        <div className="flex gap-2 border-t border-slate-200/80 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
          <button
            type="button"
            onClick={chooseFile}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white px-4 text-sm font-semibold text-ink-soft transition hover:border-sky-300 hover:text-brand"
          >
            Chụp thêm ảnh
          </button>
          <button
            type="button"
            disabled={!test}
            onClick={submit}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-brand px-4 text-center text-sm font-semibold leading-tight text-white shadow-sm transition hover:bg-brand-deep disabled:bg-slate-300 disabled:shadow-none"
          >
            Đưa vào trò chuyện
          </button>
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          void loadFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </dialog>
  );
}
