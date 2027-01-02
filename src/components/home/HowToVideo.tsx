import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { GuideVideo } from "./GuideVideo";

/** Toàn bộ cách dùng nằm trong video này; phần chi tiết và mô phỏng 3D ở trang Cơ chế sản phẩm. */
export function HowToVideo() {
  return (
    <section id="video-huong-dan" className="wrap section-y">
      <SectionHeading title="Cách dùng trong một phút" />
      <Reveal effect="zoom" className="mt-7 sm:mt-10">
        <GuideVideo />
      </Reveal>
      <Link
        href="/co-che-san-pham#luu-y"
        className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-body font-semibold text-brand hover:text-brand-deep"
      >
        Đọc kỹ lưu ý và trường hợp không nên dùng
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </section>
  );
}
