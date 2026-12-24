import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import { ArrowRight, Box, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import { TabletViewer } from "@/components/three/TabletViewer";
import { Badge } from "@/components/ui/Section";
import { Words } from "@/components/ui/Words";
import { PRICE_PER_FLUSH, SITE, formatVnd } from "@/lib/site";
import { at } from "@/lib/scrub";

const TITLE = "GlucoScent — Phát hiện sớm, an tâm mỗi ngày.";

export function Hero() {
  return (
    <section id="tong-quan" data-scroll="exit" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="aurora" data-loop />
        <div className="bg-clinical-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 pb-16 pt-10 sm:px-8 sm:pt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-6 lg:pb-24 lg:pt-16">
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
            Viên nén sinh học 2 trong 1 giúp tầm soát sớm dấu hiệu đường trong nước tiểu hoàn toàn thụ động ngay trong
            sinh hoạt hằng ngày. Không lấy máu, không thao tác phức tạp — chỉ cần thả vào két nước và quan sát màu.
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
              className="press inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-slate-200/80 bg-white px-6 py-2 text-[15px] font-semibold text-brand shadow-sm transition hover:border-sky-300 active:scale-[0.97]"
            >
              <span className="text-center">
                Đặt trước bộ trải nghiệm{" "}
                <span className="whitespace-nowrap">(chỉ {formatVnd(PRICE_PER_FLUSH)}/lần xả)</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
            </Link>
          </div>

          <ul
            style={{ "--d": 0.38 } as CSSProperties}
            className="rise mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft"
          >
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-accent" aria-hidden />
              Không xâm lấn
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" aria-hidden />
              Tự động đổi màu
            </li>
            <li className="flex items-center gap-2">
              <Leaf className="h-4 w-4 text-accent" aria-hidden />
              Tự tiêu sinh học
            </li>
          </ul>
        </div>

        <div className="scrub relative" style={at("hero-stage", 0, 1)}>
          <ViewTransition name="tablet-stage" share="morph" default="none">
            <div className="relative aspect-square w-full overflow-hidden rounded-[36px] border border-slate-200/80 bg-gradient-to-b from-white to-surface shadow-sm sm:aspect-[1/0.92] lg:aspect-square">
              <div aria-hidden className="absolute left-1/2 top-[46%] h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-mist/60 blur-2xl" />
              <div className="absolute inset-0">
                <TabletViewer tapOnTouch />
              </div>
            </div>
          </ViewTransition>
          <div className="scrub pointer-events-none absolute -left-3 bottom-20 hidden sm:block lg:-left-6" style={at("hero-chip-up", 0, 1)}>
            <div className="rise-pop rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-3 shadow-sm" style={{ "--d": 0.85 } as CSSProperties}>
              <p className="text-xs text-slate-500">Chỉ</p>
              <p className="text-lg font-bold text-ink">{formatVnd(PRICE_PER_FLUSH)}/lần xả</p>
            </div>
          </div>
          <div className="scrub pointer-events-none absolute -right-3 top-8 hidden sm:block lg:-right-5" style={at("hero-chip-down", 0, 1)}>
            <div className="rise-pop rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-3 shadow-sm" style={{ "--d": 0.72 } as CSSProperties}>
              <p className="text-xs text-slate-500">Mỗi viên dùng</p>
              <p className="text-lg font-bold text-ink">Lên tới {SITE.flushesPerTablet} lần xả</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
