"use client";

import { Rotate3d, Ruler } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { CanvasShell } from "./CanvasShell";
import { SceneLabelLayer } from "./sceneLabels";
import { CAMERA_FOV, CAMERA_POSITION, LABELS, TabletScene } from "./TabletScene";
import { TABLET_SPEC } from "./tabletGeometry";

type Props = {
  className?: string;
  /** Đặt viên nén cạnh hộp, trong vòng sáng (trang chủ). */
  withBox?: boolean;
  onReady?: () => void;
};

/** Mô hình 3D viên nén GlucoScent: trụ rỗng lõi, kích thước theo TABLET_SPEC (src/lib/tablet.ts). */
export default function GlucoScentTablet3D({ className, withBox, onReady }: Props) {
  const [showSpecs, setShowSpecs] = useState(false);
  const labelEls = useRef<Array<HTMLElement | null>>([]);

  return (
    <div className={cn("relative h-full w-full", className)}>
      <CanvasShell
        label={`Mô hình 3D ${withBox ? "hộp và viên nén" : "viên nén"} GlucoScent hình trụ rỗng lõi, có thể kéo để xoay`}
        camera={{ position: CAMERA_POSITION, fov: CAMERA_FOV, near: 0.1, far: 100 }}
        onReady={onReady}
      >
        <TabletScene showSpecs={showSpecs} withBox={withBox} labelEls={labelEls} />
      </CanvasShell>

      <SceneLabelLayer elements={labelEls}>
        {LABELS.map((label) => (
          <span
            key={label.sub}
            className="block select-none whitespace-nowrap rounded-inner border border-sky-200/90 bg-white/92 px-3 py-2 shadow-sm backdrop-blur"
          >
            <span className="block text-xs font-medium leading-none text-ink-soft">{label.sub}</span>
            <span className="mt-1.5 block text-note font-bold leading-none text-brand">{label.text}</span>
          </span>
        ))}
      </SceneLabelLayer>

      <p className="sr-only">
        Thông số: đường kính ngoài {TABLET_SPEC.outerDiameterMm} mm, lõi rỗng {TABLET_SPEC.innerDiameterMm} mm,
        chiều cao {TABLET_SPEC.heightMm} mm, khối lượng khoảng {TABLET_SPEC.weightG} g.
      </p>

      {/* Canh trái: góc phải dưới là chỗ của nút "Hỏi trợ lý" */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-2 p-3 sm:p-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-xs font-medium text-ink-soft shadow-sm backdrop-blur">
          <Rotate3d className="h-3.5 w-3.5 text-accent" aria-hidden />
          Kéo để xoay 360°
        </span>
        <button
          type="button"
          onClick={() => setShowSpecs((v) => !v)}
          aria-pressed={showSpecs}
          className={cn(
            "pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold shadow-sm backdrop-blur transition",
            showSpecs
              ? "border-brand bg-brand text-white hover:bg-brand-deep"
              : "border-slate-200/80 bg-white/90 text-brand hover:border-sky-300",
          )}
        >
          <Ruler className="h-4 w-4" aria-hidden />
          {showSpecs ? "Ẩn thông số kỹ thuật" : "Xem thông số kỹ thuật"}
        </button>
      </div>
    </div>
  );
}
