"use client";

import dynamic from "next/dynamic";
import { Rotate3d } from "lucide-react";
import { useRef, useState } from "react";
import { SafePart } from "@/components/ui/SafePart";
import { patient } from "@/lib/patient";
import { ProductPicture } from "./ProductPicture";
import { StagePoster } from "./StagePoster";
import { TabletPicture } from "./TabletPicture";
import { useDeferred3D } from "./useDeferred3D";

/** Khối 3D (three.js) nằm ở gói riêng, chỉ tải khi cần. */
const GlucoScentTablet3D = dynamic(() => patient(() => import("./GlucoScentTablet3D")), { ssr: false });

type TabletViewerProps = {
  /** Trên điện thoại chỉ mở 3D khi người dùng chạm. */
  tapOnTouch?: boolean;
  /** Viên nén đứng cạnh hộp, trong vòng sáng (khung 7 : 6). Không có thì chỉ hiện viên nén (khung vuông). */
  withBox?: boolean;
};

export function TabletViewer({ tapOnTouch, withBox }: TabletViewerProps) {
  const Picture = withBox ? ProductPicture : TabletPicture;
  const ref = useRef<HTMLDivElement>(null);
  const { started, start, broken, giveUp } = useDeferred3D(ref, { tapOnTouch });
  const [ready, setReady] = useState(false);

  return (
    <div ref={ref} className="relative h-full w-full" onPointerEnter={(e) => e.pointerType === "mouse" && start()}>
      <StagePoster hidden={ready} loading={started && !broken}>
        <Picture still={started} />
      </StagePoster>
      {started ? (
        <SafePart onFail={giveUp}>
          <GlucoScentTablet3D withBox={withBox} onReady={() => setReady(true)} />
        </SafePart>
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
