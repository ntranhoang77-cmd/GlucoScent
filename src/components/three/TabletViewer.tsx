"use client";

import dynamic from "next/dynamic";
import { Rotate3d } from "lucide-react";
import { useRef, useState } from "react";
import { StagePoster } from "./StagePoster";
import { useDeferred3D } from "./useDeferred3D";

/** Khối 3D (three.js) nằm ở gói riêng, chỉ tải khi cần. */
const GlucoScentTablet3D = dynamic(() => import("./GlucoScentTablet3D"), { ssr: false });

type TabletViewerProps = {
  defaultShowSpecs?: boolean;
  /** Ảnh nằm ở đầu trang: tải ngay. */
  priority?: boolean;
  /** Trên điện thoại chỉ mở 3D khi người dùng chạm. */
  tapOnTouch?: boolean;
};

export function TabletViewer({ defaultShowSpecs, priority, tapOnTouch }: TabletViewerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { started, start } = useDeferred3D(ref, { tapOnTouch });
  const [ready, setReady] = useState(false);

  return (
    <div ref={ref} className="relative h-full w-full" onPointerEnter={(e) => e.pointerType === "mouse" && start()}>
      <StagePoster
        src="/media/tablet.webp"
        width={720}
        height={720}
        hidden={ready}
        loading={started}
        priority={priority}
        className={started ? undefined : "float-soft"}
      />
      {started ? (
        <GlucoScentTablet3D defaultShowSpecs={defaultShowSpecs} onReady={() => setReady(true)} />
      ) : (
        <button type="button" onClick={start} className="group absolute inset-0 flex items-end justify-start p-3 text-left sm:p-4">
          <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-4 text-sm font-semibold text-brand shadow-sm transition group-hover:border-sky-300 group-active:scale-[0.97]">
            <Rotate3d className="h-4 w-4 text-accent" aria-hidden />
            Chạm để xoay 3D
          </span>
        </button>
      )}
    </div>
  );
}
