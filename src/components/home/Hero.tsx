import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import { ArrowRight, Box, Sparkles } from "lucide-react";
import { TabletViewer } from "@/components/three/TabletViewer";
import { Badge } from "@/components/ui/Section";
import { Words } from "@/components/ui/Words";
import { at } from "@/lib/scrub";

const TITLE = "GlucoScent — Phát hiện sớm, an tâm mỗi ngày.";

export function Hero() {
  return (
    <section id="tong-quan" data-scroll="exit" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="aurora" data-loop />
        <div className="bg-clinical-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 pb-12 pt-10 sm:px-8 sm:pt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-6 lg:pb-14 lg:pt-12">
        <div className="scrub" style={at("hero-text", 0, 1)}>
          <div className="rise">
            <Badge>
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              Giải pháp Passive Health-Tech
            </Badge>
          </div>

          <h1
            aria-label={TITLE}
            style={{ "--d": 0.04 } as CSSProperties}
            className="rise-words text-balance mt-5 text-[2.6rem] font-extrabold leading-[1.04] tracking-tight text-ink sm:text-[3.4rem] lg:text-[4rem]"
          >
            <Words>{TITLE}</Words>
          </h1>

          <p
            style={{ "--d": 0.18 } as CSSProperties}
            className="rise text-pretty mt-5 max-w-xl text-[17px] leading-relaxed text-ink-soft sm:text-lg"
          >
            Viên nén sinh học 2 trong 1: vừa làm sạch bồn cầu, vừa tầm soát sớm dấu hiệu đường trong nước tiểu ngay
            trong sinh hoạt hằng ngày. Không lấy máu, không thao tác phức tạp: chỉ cần thả vào két nước và quan sát màu.
          </p>

          <div
            style={{ "--d": 0.28 } as CSSProperties}
            className="rise mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
          >
            <Link
              href="/co-che-san-pham#huong-dan"
              className="btn-sheen press inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white shadow-sm transition hover:bg-brand-deep active:scale-[0.97]"
            >
              <Box className="h-4 w-4" aria-hidden />
              Xem hướng dẫn 3D
            </Link>
            <Link
              href="/hoi-dap-dang-ky#dang-ky"
              className="press inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-slate-200/80 bg-white px-6 text-[15px] font-semibold text-brand shadow-sm transition hover:border-sky-300 active:scale-[0.97]"
            >
              Đặt trước bộ trải nghiệm
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>

        <div className="scrub" style={at("hero-stage", 0, 1)}>
          <ViewTransition name="tablet-stage" share="morph" default="none">
            <div className="relative aspect-square w-full overflow-hidden rounded-[36px] border border-slate-200/80 bg-gradient-to-b from-white to-surface shadow-sm sm:aspect-[1/0.92] lg:aspect-[1/0.9]">
              <div aria-hidden className="absolute left-1/2 top-[46%] h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-mist/60 blur-2xl" />
              <div className="absolute inset-0">
                <TabletViewer tapOnTouch />
              </div>
            </div>
          </ViewTransition>
        </div>
      </div>
    </section>
  );
}
