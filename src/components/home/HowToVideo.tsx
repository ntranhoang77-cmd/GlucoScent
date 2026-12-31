import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { GuideVideo } from "./GuideVideo";

/** Toàn bộ cách dùng nằm trong video này; phần chi tiết và mô phỏng 3D ở trang Cơ chế sản phẩm. */
export function HowToVideo() {
  return (
    <section id="video-huong-dan" className="mx-auto max-w-7xl px-5 pb-16 pt-6 sm:px-8 sm:pb-20 sm:pt-8">
      <SectionHeading title="Xem cách dùng trong một phút." />
      <Reveal effect="zoom" className="mt-7 sm:mt-9">
        <GuideVideo />
      </Reveal>
      <Link
        href="/co-che-san-pham#luu-y"
        className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-brand hover:text-brand-deep"
      >
        Đọc kỹ lưu ý và trường hợp không nên dùng
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </section>
  );
}
