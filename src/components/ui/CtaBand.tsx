import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { Reveal } from "./Reveal";
import { Words } from "./Words";
import { PLAN_SIZES } from "@/lib/registerSchema";

// Dấu cách không ngắt dòng giữa "trải" và "nghiệm".
const TITLE = "Đặt trước bộ trải\u00a0nghiệm GlucoScent";

/** "1, 3 hoặc 6" */
const SIZES = PLAN_SIZES.join(", ").replace(/, (\d+)$/, " hoặc $1");

/** Lời mời đặt trước ở cuối trang, kèm ảnh thật của hộp và viên nén. */
export function CtaBand() {
  return (
    <section className="wrap pb-16 sm:pb-24">
      <div className="grid overflow-hidden rounded-stage lg:grid-cols-2">
        <div className="relative aspect-[5/3] bg-mist lg:order-2 lg:aspect-auto">
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
          <img
            src="/media/san-pham-v1.webp"
            width={1100}
            height={660}
            alt="Hộp GlucoScent màu xanh than và viên nén trắng hình trụ rỗng, có hạt xanh li ti"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <Reveal effect="fill" className="flex flex-col justify-center overflow-hidden bg-brand px-6 py-10 text-white sm:px-12 sm:py-14 lg:min-h-[24rem]">
          <h2 aria-label={TITLE} style={{ "--d": 0.45 } as CSSProperties} className="text-balance text-heading">
            <Words>{TITLE}</Words>
          </h2>
          <p style={{ "--d": 0.65 } as CSSProperties} className="part mt-3 max-w-md text-body text-sky-100 sm:text-lead">
            Chọn {SIZES} viên. Sắp hết viên, Zalo OA nhắc bạn thay.
          </p>
          <div style={{ "--d": 0.75 } as CSSProperties} className="part mt-7">
            <Link
              href="/hoi-dap-dang-ky#dang-ky"
              className="press inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-white px-7 text-body font-semibold text-brand shadow-sm transition hover:bg-sky-50 max-sm:w-full"
            >
              Đăng ký đặt trước
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
