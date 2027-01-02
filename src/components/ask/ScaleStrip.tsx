import { MAX_LEVEL } from "@/lib/colorAnalysis";
import { COLOR_SCALE } from "@/lib/site";
import { cn } from "@/lib/cn";

/** Thanh 5 mức màu đối chiếu, có kim chỉ vị trí màu nước đọc được từ ảnh. */
export function ScaleStrip({ position, className }: { position: number; className?: string }) {
  const clamped = Math.min(MAX_LEVEL, Math.max(0, position));
  const level = Math.round(clamped);
  const left = ((clamped + 0.5) / COLOR_SCALE.length) * 100;

  return (
    <div
      role="img"
      aria-label={`Vị trí trên thang màu: mức ${level}/${MAX_LEVEL}, ${COLOR_SCALE[level].name.toLowerCase()}`}
      className={cn("relative pt-2.5", className)}
    >
      <span
        aria-hidden
        className="needle absolute top-0 h-0 w-0 -translate-x-1/2 border-x-[6px] border-t-[8px] border-x-transparent border-t-brand"
        style={{ left: `${left}%` }}
      />
      <div aria-hidden className="flex h-3 gap-[2px] overflow-hidden rounded-full bg-slate-200 p-px">
        {COLOR_SCALE.map((c) => (
          <span key={c.level} className="flex-1 first:rounded-l-full last:rounded-r-full" style={{ backgroundColor: c.hex }} />
        ))}
      </div>
      <div aria-hidden className="mt-1.5 grid grid-cols-5 text-center text-xs font-medium leading-none text-slate-500">
        {COLOR_SCALE.map((c) => (
          <span key={c.level} className={cn(c.level === level && "font-bold text-brand")}>
            {c.level}
          </span>
        ))}
      </div>
    </div>
  );
}
