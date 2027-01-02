import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import { ArrowRight, Box } from "lucide-react";
import { TabletViewer } from "@/components/three/TabletViewer";
import { Bubbles } from "@/components/ui/Bubbles";
import { Badge } from "@/components/ui/Section";
import { Silk } from "@/components/ui/Silk";
import { Words } from "@/components/ui/Words";
import { at } from "@/lib/scrub";

const TITLE = "GlucoScent — Phát hiện sớm, an tâm mỗi ngày.";
/** Ngắt dòng theo ý: tên sản phẩm, rồi khẩu hiệu. */
const LINES = ["GlucoScent", "Phát hiện sớm,", "an tâm mỗi ngày."];

/** Cảnh mở đầu lấy từ video giới thiệu: hộp và viên nén trong vòng sáng, giữa làn nước. */
export function Hero() {
  return (
    <section id="tong-quan" data-scroll="exit" className="silk -mt-16 pt-16">
      <Silk />
      <Bubbles />
      {/* Điện thoại: tên → sản phẩm → mô tả, để vừa mở trang đã thấy sản phẩm */}
      <div className="wrap relative grid grid-cols-1 pb-12 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.16fr)] lg:gap-x-6 lg:pb-14 lg:pt-10">
        <div className="scrub lg:self-end" style={at("hero-text", 0, 1)}>
          <Badge className="rise">Giải pháp Passive Health-Tech</Badge>

          <h1 aria-label={TITLE} className="rise-words mt-5 text-display text-navy">
            {LINES.map((line, i) => (
              <span key={line} style={{ "--d": 0.04 + i * 0.07 } as CSSProperties} className={i === 0 ? "wordmark block" : "block"}>
                <Words>{line}</Words>
              </span>
            ))}
          </h1>
        </div>

        <div className="scrub max-lg:-my-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center" style={at("hero-stage", 0, 1)}>
          <ViewTransition name="tablet-stage" share="morph" default="none">
            <div className="relative aspect-[7/6] max-lg:mx-auto max-lg:max-w-[min(40rem,68vh)] max-sm:-mx-5 lg:-mr-4 min-[1400px]:-mr-10">
              <TabletViewer withBox tapOnTouch />
            </div>
          </ViewTransition>
        </div>

        <div className="scrub max-lg:mt-4 lg:self-start" style={at("hero-text", 0, 1)}>
          <p style={{ "--d": 0.24 } as CSSProperties} className="rise max-w-[34rem] text-lead text-ink-soft lg:mt-5">
            Viên nén sinh học 2 trong 1: vừa làm sạch bồn cầu, vừa tầm soát sớm dấu hiệu đường trong nước tiểu ngay trong
            sinh hoạt hằng ngày. Không lấy máu, không thao tác phức tạp.
          </p>

          <div style={{ "--d": 0.34 } as CSSProperties} className="rise mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/co-che-san-pham#huong-dan" className="btn btn-main btn-sheen press min-h-13 px-7 text-body">
              <Box className="h-4 w-4" aria-hidden />
              Xem hướng dẫn 3D
            </Link>
            <Link href="/hoi-dap-dang-ky#dang-ky" className="btn btn-plain press min-h-13 px-7 text-body">
              Đặt trước bộ trải nghiệm
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          <p style={{ "--d": 0.42 } as CSSProperties} className="rise mt-6 max-w-[34rem] text-note text-ink-soft">
            Hỗ trợ tầm soát cảnh báo sớm ban đầu, không thay thế xét nghiệm và chẩn đoán của bác sĩ.
          </p>
        </div>
      </div>
    </section>
  );
}
