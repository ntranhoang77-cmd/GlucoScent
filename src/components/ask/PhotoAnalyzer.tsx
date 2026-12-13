"use client";

import { Camera, Crosshair, Droplet, ImagePlus, Loader2, Pipette, ScanLine, ShieldCheck, SunMedium, Timer, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type DragEvent, type MouseEvent } from "react";
import {
  CONFIDENCE_TEXT,
  MAX_LEVEL,
  NOTE_TEXT,
  estimateWhite,
  readWaterColor,
  rgbToCss,
  sampleRegion,
  type ColorReading,
  type Confidence,
  type RGB,
  type RegionSample,
} from "@/lib/colorAnalysis";
import { COLOR_SCALE, RESULT_COPY } from "@/lib/site";
import { cn } from "@/lib/cn";
import { ScaleStrip } from "./ScaleStrip";

/** Cạnh dài nhất của ảnh sau khi thu nhỏ: đủ chi tiết để đọc màu, nhẹ cho điện thoại. */
const MAX_SIDE = 1280;
const MAX_FILE_MB = 25;

type Point = { x: number; y: number };
type Size = { width: number; height: number };
type Tool = "water" | "white";
type Phase = "empty" | "loading" | "ready";

const TIPS = [
  { icon: Timer, text: "Chụp trong khoảng 20–30 giây sau khi đi vệ sinh, trước khi xả nước." },
  { icon: SunMedium, text: "Bật đèn phòng và tắt đèn flash để tránh lóa sáng." },
  { icon: ScanLine, text: "Chụp từ trên xuống, lấy cả phần sứ trắng quanh vùng nước để cân bằng màu." },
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

function Marker({ point, size, kind }: { point: Point; size: Size; kind: Tool }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute aspect-square min-w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white",
        kind === "water"
          ? "shadow-[0_0_0_2px_var(--color-brand),0_2px_10px_rgba(15,23,42,0.45)]"
          : "border-dashed shadow-[0_0_0_2px_rgba(15,23,42,0.6)]",
      )}
      style={{
        left: `${(point.x / size.width) * 100}%`,
        top: `${(point.y / size.height) * 100}%`,
        width: `${((2 * sampleRadius(size)) / size.width) * 100}%`,
      }}
    />
  );
}

type Props = {
  onClose: () => void;
  onResult: (reading: ColorReading) => void;
};

/**
 * Hộp thoại đọc màu nước từ ảnh: chụp/chọn ảnh → chạm vào vùng nước → so với thang 5 mức.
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
  const loadIdRef = useRef(0);

  const [phase, setPhase] = useState<Phase>("empty");
  const [error, setError] = useState<string | null>(null);
  const [size, setSize] = useState<Size | null>(null);
  const [tool, setTool] = useState<Tool>("water");
  const [white, setWhite] = useState<{ color: RGB; point: Point | null } | null>(null);
  const [water, setWater] = useState<{ sample: RegionSample; point: Point } | null>(null);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      pickRef.current?.focus();
    }
    const canvas = canvasRef.current;
    const loads = loadIdRef;
    return () => {
      // Đóng hộp thoại → bỏ ảnh khỏi bộ nhớ.
      loads.current++;
      pixelsRef.current = null;
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
    };
  }, []);

  const reading = useMemo(() => (water ? readWaterColor(water.sample, white?.color ?? null) : null), [water, white]);

  // Sau mỗi lần chạm vào vùng nước: cuộn vừa đủ để thấy thẻ kết quả (màn hình điện thoại thấp).
  useEffect(() => {
    const body = bodyRef.current;
    const card = resultRef.current;
    if (!water || !body || !card) return;
    const b = body.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    if (c.bottom <= b.bottom) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    body.scrollBy({ top: Math.max(0, Math.min(c.bottom - b.bottom + 12, c.top - b.top - 12)), behavior: reduce ? "auto" : "smooth" });
  }, [water]);

  const close = () => dialogRef.current?.close();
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

    const id = ++loadIdRef.current;
    setPhase("loading");
    setError(null);
    setHint(null);
    setWater(null);
    setWhite(null);
    setTool("water");

    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      if (id !== loadIdRef.current) return;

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

      const autoWhite = estimateWhite(pixels.data, width, height);
      setWhite(autoWhite ? { color: autoWhite, point: null } : null);
      setSize({ width, height });
      setPhase("ready");
    } catch {
      if (id !== loadIdRef.current) return;
      pixelsRef.current = null;
      setSize(null);
      setPhase("empty");
      setError("Không mở được ảnh này. Hãy chụp lại hoặc chọn ảnh định dạng JPG/PNG.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function pick(point: Point, mode: Tool) {
    const pixels = pixelsRef.current;
    if (!pixels) return;
    const sample = sampleRegion(pixels.data, pixels.width, pixels.height, point.x, point.y, sampleRadius(pixels));
    if (!sample) return;

    if (mode === "white") {
      if (!looksLikeCeramic(sample)) {
        setHint("Điểm này chưa giống sứ trắng — hãy chạm vào phần sứ trắng sáng, ngoài vùng nước, không bị bóng đổ hay lóa sáng.");
        return;
      }
      setWhite({ color: sample.color, point });
      setTool("water");
      setHint(water ? null : "Đã cân bằng màu. Giờ hãy chạm vào giữa vùng nước.");
      return;
    }
    if (sample.used < 12) {
      // Gần như toàn bộ vùng chạm bị lóa sáng hoặc quá tối → không đoán mức màu.
      setWater(null);
      setHint("Vùng này bị lóa sáng hoặc quá tối nên không đọc được màu — hãy chạm vào chỗ nước khác.");
      return;
    }
    setWater({ sample, point });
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

  const readCenter = () => {
    if (!size) return;
    setTool("water");
    pick({ x: size.width / 2, y: size.height / 2 }, "water");
  };

  const onDrop = (e: DragEvent<HTMLDialogElement>) => {
    e.preventDefault();
    void loadFile(e.dataTransfer.files[0]);
  };

  const submit = () => {
    if (!reading) return;
    onResult(reading);
    close();
  };

  const scale = reading ? COLOR_SCALE[reading.level] : null;
  const changed = (reading?.level ?? 0) > 0;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      aria-labelledby="photo-analyzer-title"
      aria-describedby="photo-analyzer-desc"
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-white p-0 text-ink backdrop:bg-slate-900/60 open:flex open:flex-col sm:m-auto sm:h-auto sm:max-h-[calc(100dvh-3rem)] sm:max-w-xl sm:rounded-[28px] sm:shadow-2xl"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist text-brand">
            <Camera className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 id="photo-analyzer-title" className="text-[15px] font-bold text-ink">
              Đọc màu nước từ ảnh
            </h2>
            <p id="photo-analyzer-desc" className="text-xs text-ink-soft">
              Thang 5 mức · ảnh không rời máy của bạn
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
                  Đang mở ảnh…
                </p>
              ) : (
                <>
                  <ImagePlus className="mx-auto h-8 w-8 text-brand" aria-hidden />
                  <p className="mt-2 text-[15px] font-semibold text-ink">Chụp hoặc chọn ảnh lòng bồn cầu</p>
                  <p className="text-pretty mt-1 text-[13px] leading-relaxed text-ink-soft">
                    Sau đó chạm vào vùng nước — trợ lý sẽ so màu với thang 5 mức của GlucoScent.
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="group" aria-label="Chọn vùng cần chạm trên ảnh" className="inline-flex rounded-full border border-slate-200/80 bg-surface p-1">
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
                    "inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition sm:px-3.5",
                    tool === value ? "bg-white text-brand shadow-sm ring-1 ring-slate-200/80" : "text-ink-soft hover:text-ink",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={readCenter}
              aria-label="Đọc vùng giữa ảnh"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-2 text-[13px] font-semibold text-accent-ink transition hover:text-brand"
            >
              <Crosshair className="h-4 w-4" aria-hidden />
              <span className="sm:hidden">Giữa ảnh</span>
              <span className="hidden sm:inline">Đọc vùng giữa ảnh</span>
            </button>
          </div>
          <p className="mt-2.5 text-[13px] leading-relaxed text-ink-soft">
            {tool === "water"
              ? "Chạm vào giữa vùng nước trong lòng bồn cầu."
              : "Chạm vào phần sứ trắng sáng (ngoài vùng nước) để cân bằng màu theo ánh sáng thực tế."}
          </p>

          <div
            className="relative mx-auto mt-3 overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200 [--photo-max-h:40dvh] sm:[--photo-max-h:46vh]"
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
              aria-label="Ảnh bạn đã chọn. Chạm vào vùng nước để đọc màu."
              className={cn("absolute inset-0 block h-full w-full touch-manipulation", tool === "white" ? "cursor-cell" : "cursor-crosshair")}
            />
            {size && white?.point && <Marker point={white.point} size={size} kind="white" />}
            {size && water && <Marker point={water.point} size={size} kind="water" />}
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            {white
              ? white.point
                ? "Đã cân bằng màu theo điểm sứ trắng bạn chọn (vòng nét đứt)."
                : "Đã tự cân bằng màu theo phần sứ trắng trong ảnh."
              : "Chưa thấy phần sứ trắng rõ ràng — chọn “Sứ trắng” rồi chạm vào phần sứ trắng để kết quả sát hơn."}
          </p>
          {hint && (
            <p role="status" className="mt-2 rounded-xl border border-sky-200 bg-mist/60 px-3.5 py-2.5 text-[13px] text-brand-deep">
              {hint}
            </p>
          )}

          <div ref={resultRef} aria-live="polite" className="mt-4">
            {reading && scale ? (
              <div
                className={cn(
                  "rounded-2xl border p-4",
                  changed ? "border-amber-200/80 bg-amber-50/60" : "border-emerald-200/80 bg-emerald-50/50",
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="h-12 w-12 shrink-0 rounded-xl shadow-inner ring-1 ring-slate-300/70"
                    style={{ backgroundColor: rgbToCss(reading.corrected) }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-bold text-ink">
                      Mức {reading.level}/{MAX_LEVEL} · {scale.name}
                    </p>
                    <p className="text-[13px] text-ink-soft">{changed ? RESULT_COPY.changed.title : RESULT_COPY.normal.title}</p>
                  </div>
                  <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold", CONFIDENCE_STYLE[reading.confidence])}>
                    Tin cậy: {CONFIDENCE_TEXT[reading.confidence]}
                  </span>
                </div>
                <ScaleStrip position={reading.position} className="mt-3.5" />
                <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
                  {changed ? RESULT_COPY.changed.body : RESULT_COPY.normal.body}
                </p>
                {reading.notes.length > 0 && (
                  <ul className="mt-2.5 space-y-1.5">
                    {reading.notes.map((note) => (
                      <li key={note} className="flex gap-2 text-[13px] leading-relaxed text-ink-soft">
                        <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                        {NOTE_TEXT[note]}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-slate-300 px-4 py-5 text-center text-[13px] text-slate-500">
                Chạm vào vùng nước trên ảnh để xem mức màu.
              </p>
            )}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
            Kết quả là mức màu tham khảo để tầm soát cảnh báo sớm ban đầu — không phải chỉ số đường huyết và không thay thế
            xét nghiệm hay chẩn đoán.
          </p>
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
            Chọn ảnh khác
          </button>
          <button
            type="button"
            disabled={!reading}
            onClick={submit}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-brand px-4 text-center text-sm font-semibold leading-tight text-white shadow-sm transition hover:bg-brand-deep disabled:bg-slate-300 disabled:shadow-none"
          >
            Thêm vào trò chuyện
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
