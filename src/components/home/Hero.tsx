"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Box, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import { TabletViewer } from "@/components/three/TabletViewer";
import { Badge } from "@/components/ui/Section";
import { PRICE_PER_FLUSH, SITE, formatVnd } from "@/lib/site";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section id="tong-quan" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -right-40 -top-40 h-[640px] w-[640px] rounded-full bg-mist/70 blur-3xl" />
        <div className="bg-clinical-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>

      <div className="relative mx-auto grid grid-cols-1 max-w-7xl items-center gap-10 px-5 pb-16 pt-10 sm:px-8 sm:pt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-6 lg:pb-24 lg:pt-16">
        <div>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
            <Badge>
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              Giải pháp Passive Health-Tech
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.06, ease }}
            className="text-balance mt-5 text-[2.6rem] font-extrabold leading-[1.04] tracking-tight text-ink sm:text-[3.4rem] lg:text-[4rem]"
          >
            GlucoScent — Phát hiện sớm, an tâm mỗi ngày.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease }}
            className="text-pretty mt-5 max-w-xl text-[17px] leading-relaxed text-ink-soft sm:text-lg"
          >
            Viên nén sinh học 2 trong 1 giúp tầm soát sớm dấu hiệu đường trong nước tiểu hoàn toàn thụ động ngay trong
            sinh hoạt hằng ngày. Không lấy máu, không thao tác phức tạp — chỉ cần thả vào két nước và quan sát màu.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18, ease }}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
          >
            <Link
              href="/co-che-san-pham#huong-dan"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white shadow-sm transition hover:bg-brand-deep"
            >
              <Box className="h-4 w-4" aria-hidden />
              Xem hướng dẫn 3D
            </Link>
            <Link
              href="/hoi-dap-dang-ky#dang-ky"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-slate-200/80 bg-white px-6 py-2 text-[15px] font-semibold text-brand shadow-sm transition hover:border-sky-300"
            >
              <span className="text-center">
                Đặt trước bộ trải nghiệm{" "}
                <span className="whitespace-nowrap">(chỉ {formatVnd(PRICE_PER_FLUSH)}/lần xả)</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
            </Link>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft"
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
          </motion.ul>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.1, ease }}
          className="relative"
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-[36px] border border-slate-200/80 bg-gradient-to-b from-white to-surface shadow-sm sm:aspect-[1/0.92] lg:aspect-square">
            <div aria-hidden className="absolute left-1/2 top-[46%] h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-mist/60 blur-2xl" />
            <div className="absolute inset-0">
              <TabletViewer />
            </div>
          </div>
          <div className="pointer-events-none absolute -left-3 bottom-20 hidden rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-sm backdrop-blur sm:block lg:-left-6">
            <p className="text-xs text-slate-500">Chỉ</p>
            <p className="text-lg font-bold text-ink">{formatVnd(PRICE_PER_FLUSH)}/lần xả</p>
          </div>
          <div className="pointer-events-none absolute -right-3 top-8 hidden rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-sm backdrop-blur sm:block lg:-right-5">
            <p className="text-xs text-slate-500">Mỗi viên dùng</p>
            <p className="text-lg font-bold text-ink">Lên tới {SITE.flushesPerTablet} lần xả</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
