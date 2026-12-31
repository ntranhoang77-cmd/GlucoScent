import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { Reveal } from "./Reveal";
import { Words } from "./Words";
import { PLAN_SIZES } from "@/lib/registerSchema";

const TITLE = "Đặt trước bộ trải nghiệm GlucoScent cho gia đình bạn.";

/** "1, 3 hoặc 6" */
const SIZES = PLAN_SIZES.join(", ").replace(/, (\d+)$/, " hoặc $1");

export function CtaBand() {
  return (
    <section className="px-5 pb-20 sm:px-8" data-scroll="cover">
      <Reveal effect="fill" className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-brand px-6 py-12 text-white sm:px-12 sm:py-14">
        <svg
          aria-hidden
          className="scrub pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] opacity-[0.12]"
          style={{ "--k": "cta-ring" } as CSSProperties}
          viewBox="0 0 200 200"
        >
          <circle cx="100" cy="100" r="90" fill="none" stroke="white" strokeWidth="26" />
          <circle cx="100" cy="100" r="30" fill="none" stroke="white" strokeWidth="2" />
          <circle cx="100" cy="100" r="60" fill="none" stroke="white" strokeWidth="1" strokeDasharray="3 6" />
        </svg>
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <div>
            <h2
              aria-label={TITLE}
              style={{ "--d": 0.45 } as CSSProperties}
              className="text-balance max-w-2xl text-[1.9rem] font-bold leading-[1.12] tracking-tight sm:text-[2.4rem]"
            >
              <Words>{TITLE}</Words>
            </h2>
            <p style={{ "--d": 0.65 } as CSSProperties} className="part mt-3 max-w-xl text-[16px] leading-relaxed text-sky-100/90">
              Chọn {SIZES} viên. Sắp hết viên, Zalo OA nhắc bạn thay.
            </p>
          </div>
          <Link
            href="/hoi-dap-dang-ky#dang-ky"
            style={{ "--d": 0.75 } as CSSProperties}
            className="part press inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-brand shadow-sm transition hover:bg-sky-50"
          >
            Đăng ký đặt trước
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
