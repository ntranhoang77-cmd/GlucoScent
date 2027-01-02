import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { ProductPicture } from "@/components/three/ProductPicture";
import { PLAN_SIZES } from "@/lib/registerSchema";
import { Reveal } from "./Reveal";
import { Silk } from "./Silk";
import { Words } from "./Words";

// Dấu cách không ngắt dòng giữa "trải" và "nghiệm".
const TITLE = "Đặt trước bộ trải\u00a0nghiệm GlucoScent";

/** "1, 3 hoặc 6" */
const SIZES = PLAN_SIZES.join(", ").replace(/, (\d+)$/, " hoặc $1");

/** Lời mời đặt trước ở cuối trang: trở lại cảnh sản phẩm giữa làn nước như đoạn kết của video giới thiệu. */
export function CtaBand() {
  return (
    <section className="silk">
      <Silk lazy />
      <div className="wrap grid items-center gap-x-8 pb-16 pt-14 sm:pb-20 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:py-14">
        <Reveal effect="parts" className="relative">
          <h2 aria-label={TITLE} className="text-balance text-title text-navy">
            <Words>{TITLE}</Words>
          </h2>
          <p style={{ "--d": 0.25 } as CSSProperties} className="part mt-4 max-w-md text-body text-ink-soft sm:text-lead">
            Chọn {SIZES} viên. Sắp hết viên, Zalo OA nhắc bạn thay.
          </p>
          <div style={{ "--d": 0.35 } as CSSProperties} className="part mt-7">
            <Link href="/hoi-dap-dang-ky#dang-ky" className="btn btn-main btn-sheen press min-h-13 px-8 text-body max-sm:w-full">
              Đăng ký đặt trước
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </Reveal>
        <div data-loop className="relative mx-auto aspect-[7/6] w-full max-w-[min(36rem,64vh)] max-lg:-mb-6 max-lg:mt-2 lg:max-w-none">
          <ProductPicture lazy />
        </div>
      </div>
    </section>
  );
}
