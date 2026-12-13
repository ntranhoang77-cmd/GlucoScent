import Link from "next/link";
import { ArrowRight, BellRing, MessageCircleQuestion } from "lucide-react";
import { Reveal } from "./Reveal";
import { PRICE_PER_FLUSH, SITE, formatVnd } from "@/lib/site";

export function CtaBand({ variant = "order" }: { variant?: "order" | "ask" }) {
  return (
    <section className="px-5 pb-20 sm:px-8">
      <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-brand px-6 py-12 text-white sm:px-12 sm:py-14">
        <svg
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] opacity-[0.12]"
          viewBox="0 0 200 200"
        >
          <circle cx="100" cy="100" r="90" fill="none" stroke="white" strokeWidth="26" />
          <circle cx="100" cy="100" r="30" fill="none" stroke="white" strokeWidth="2" />
          <circle cx="100" cy="100" r="60" fill="none" stroke="white" strokeWidth="1" strokeDasharray="3 6" />
        </svg>
        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[13px] font-semibold text-sky-100">
              <BellRing className="h-4 w-4" aria-hidden />
              Nhắc lịch thay viên qua Zalo OA
            </p>
            <h2 className="text-balance mt-4 text-[1.9rem] font-bold leading-[1.12] tracking-tight sm:text-[2.4rem]">
              {variant === "order"
                ? "Đặt trước bộ trải nghiệm GlucoScent cho gia đình bạn."
                : "Còn thắc mắc? Trợ lý AI luôn sẵn sàng giải đáp."}
            </h2>
            <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-sky-100/90">
              Chỉ {formatVnd(PRICE_PER_FLUSH)} cho mỗi lần xả — một viên dùng lên tới {SITE.flushesPerTablet} lần xả. Đăng
              ký để được nhắc thay viên kịp thời, theo dõi không gián đoạn.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
            <Link
              href="/hoi-dap-dang-ky#dang-ky"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-brand shadow-sm transition hover:bg-sky-50"
            >
              Đăng ký đặt trước
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/hoi-dap-dang-ky#hoi-dap"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/30 px-6 text-[15px] font-semibold text-white transition hover:bg-white/10"
            >
              <MessageCircleQuestion className="h-4 w-4" aria-hidden />
              Hỏi trợ lý GlucoScent AI
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
