"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { COLOR_SCALE, RESULT_COPY } from "@/lib/site";
import { cn } from "@/lib/cn";

type Props = {
  level: number;
  onChange: (level: number) => void;
};

/** Bộ mô phỏng cột màu đối chiếu — thiết kế như thẻ màu y tế đi kèm trong hộp. */
export function ColorScaleSimulator({ level, onChange }: Props) {
  const current = COLOR_SCALE[level];
  const changed = level > 0;
  const copy = changed ? RESULT_COPY.changed : RESULT_COPY.normal;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-sm font-semibold text-ink">Cột màu đối chiếu</p>
        <p className="text-xs text-slate-500">Bấm hoặc kéo để chọn mức màu</p>
      </div>

      <div className="relative mt-3">
        <div className="flex h-11 gap-[3px] overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 p-[3px]">
          {COLOR_SCALE.map((c) => (
            <span
              key={c.level}
              className={cn(
                "flex-1 rounded-[9px] transition-[box-shadow] duration-300",
                c.level === level && "shadow-[inset_0_0_0_2px_rgba(255,255,255,0.9)]",
              )}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
        <input
          type="range"
          min={0}
          max={COLOR_SCALE.length - 1}
          step={1}
          value={level}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Chọn mức màu trên cột màu đối chiếu"
          aria-valuetext={`${current.name} — ${current.intensity}`}
          className="scale-range absolute top-0"
          style={{ left: "calc(10% - 15px)", width: "calc(80% + 30px)" }}
        />
      </div>

      <div className="mt-1 grid grid-cols-5">
        {COLOR_SCALE.map((c) => (
          <button
            key={c.level}
            type="button"
            onClick={() => onChange(c.level)}
            aria-pressed={c.level === level}
            className={cn(
              "flex min-h-11 flex-col items-center justify-start rounded-lg px-0.5 pt-1.5 text-center text-[11px] leading-tight transition sm:text-xs",
              c.level === level ? "font-semibold text-brand" : "text-slate-500 hover:text-ink",
            )}
          >
            {c.name}
            {c.level === 0 && <span className="mt-0.5 text-[10px] font-normal text-slate-500">Bình thường</span>}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={changed ? `changed-${level}` : "normal"}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "flex gap-3 rounded-xl border p-3.5",
              changed ? "border-amber-200/80 bg-amber-50/70" : "border-emerald-200/80 bg-emerald-50/60",
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                changed ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700",
              )}
            >
              {changed ? <AlertTriangle className="h-4 w-4" aria-hidden /> : <CheckCircle2 className="h-4 w-4" aria-hidden />}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-ink">{copy.title}</p>
                {changed && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: current.hex }} />
                    Mức {level}/4 · {current.intensity}
                  </span>
                )}
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{copy.body}</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
        Mô phỏng minh họa. Kết quả đổi màu chỉ mang tính tầm soát cảnh báo sớm, không thay thế chẩn đoán y khoa.
      </p>
    </div>
  );
}
