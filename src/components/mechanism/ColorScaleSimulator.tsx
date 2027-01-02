"use client";

import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Bowl } from "@/components/ui/Bowl";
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
    <div className="rounded-box border border-slate-200/80 bg-white p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-body font-semibold text-ink">Cột màu đối chiếu</p>
          <p className="text-note text-ink-soft">Bấm hoặc kéo để chọn mức màu.</p>
        </div>
        {/* Màn hình nhỏ: lúc kéo cột màu thì bồn cầu 3D đã trôi lên trên, nên cho xem màu nước ngay tại đây. */}
        <Bowl level={level} className="w-16 lg:hidden" />
      </div>

      <div className="relative mt-3">
        <div className="flex h-11 gap-[3px] overflow-hidden rounded-inner border border-slate-300/80 bg-slate-300/50 p-[3px]">
          {COLOR_SCALE.map((c) => (
            <span
              key={c.level}
              className={cn(
                "flex-1 rounded-[7px] transition-[box-shadow] duration-300",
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
              "flex min-h-11 flex-col items-center justify-start rounded-inner px-0.5 pt-1.5 text-center text-xs leading-tight transition",
              c.level === level ? "font-semibold text-brand" : "text-ink-soft hover:text-ink",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-3">
        <div
          key={changed ? `changed-${level}` : "normal"}
          className={cn("rise-fast flex gap-3 rounded-inner border-l-4 p-3.5", changed ? "border-amber-500 bg-amber-50" : "border-emerald-500 bg-emerald-50/70")}
        >
          {changed ? (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden />
          ) : (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
          )}
          <div className="min-w-0">
            <p className="text-body font-semibold text-ink">{copy.title}</p>
            {changed && (
              <p className="text-note font-semibold text-amber-800">
                Mức {level}/4: {current.intensity.toLowerCase()}
              </p>
            )}
            <p className="mt-1 text-note text-ink-soft">{copy.body}</p>
          </div>
        </div>
      </div>

      <p className="mt-3 text-mini text-slate-500">Mô phỏng minh họa, không phải kết quả chẩn đoán.</p>
    </div>
  );
}
