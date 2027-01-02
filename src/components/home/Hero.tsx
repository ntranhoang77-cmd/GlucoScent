import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import { ArrowRight, Box } from "lucide-react";
import { TabletViewer } from "@/components/three/TabletViewer";
import { Badge } from "@/components/ui/Section";
import { Words } from "@/components/ui/Words";
import { at } from "@/lib/scrub";

const TITLE = "GlucoScent — Phát hiện sớm, an tâm mỗi ngày.";
/** Ngắt dòng theo ý: tên sản phẩm, rồi khẩu hiệu. */
const LINES = ["GlucoScent", "Phát hiện sớm,", "an tâm mỗi ngày."];

export function Hero() {
  return (
    <section id="tong-quan" data-scroll="exit" className="sky relative overflow-hidden">
      <div className="wrap relative grid grid-cols-1 items-center gap-8 pb-14 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.04fr)] lg:gap-10 lg:py-12">
        <div className="scrub" style={at("hero-text", 0, 1)}>
          <Badge className="rise">Giải pháp Passive Health-Tech</Badge>

          <h1 aria-label={TITLE} className="rise-words mt-5 text-display text-ink">
            {LINES.map((line, i) => (
              <span key={line} style={{ "--d": 0.04 + i * 0.07 } as CSSProperties} className={i === 0 ? "block text-brand" : "block"}>
                <Words>{line}</Words>
              </span>
            ))}
          </h1>

          <p style={{ "--d": 0.24 } as CSSProperties} className="rise mt-5 max-w-[34rem] text-lead text-ink-soft">
            Viên nén sinh học 2 trong 1: vừa làm sạch bồn cầu, vừa tầm soát sớm dấu hiệu đường trong nước tiểu ngay trong
            sinh hoạt hằng ngày. Không lấy máu, không thao tác phức tạp.
          </p>

          <div style={{ "--d": 0.34 } as CSSProperties} className="rise mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/co-che-san-pham#huong-dan"
              className="btn-sheen press inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-brand px-7 text-body font-semibold text-white shadow-sm transition hover:bg-brand-deep active:scale-[0.97]"
            >
              <Box className="h-4 w-4" aria-hidden />
              Xem hướng dẫn 3D
            </Link>
            <Link
              href="/hoi-dap-dang-ky#dang-ky"
              className="press inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-slate-200/80 bg-white px-7 text-body font-semibold text-brand shadow-sm transition hover:border-sky-300 active:scale-[0.97]"
            >
              Đặt trước bộ trải nghiệm
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          <p style={{ "--d": 0.42 } as CSSProperties} className="rise mt-6 max-w-[34rem] text-note text-ink-soft">
            Hỗ trợ tầm soát cảnh báo sớm ban đầu, không thay thế xét nghiệm và chẩn đoán của bác sĩ.
          </p>
        </div>

        <div className="scrub" style={at("hero-stage", 0, 1)}>
          <ViewTransition name="tablet-stage" share="morph" default="none">
            <div className="relative mx-auto aspect-square w-full max-w-[38rem]">
              <span aria-hidden className="disc absolute inset-[4%]" />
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
