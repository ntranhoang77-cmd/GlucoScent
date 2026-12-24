import type { Metadata } from "next";
import { HowItWorks } from "@/components/mechanism/HowItWorks";
import { Lifecycle } from "@/components/mechanism/Lifecycle";
import { Precautions } from "@/components/mechanism/Precautions";
import { ProductShowcase } from "@/components/mechanism/ProductShowcase";
import { UsageGuide } from "@/components/mechanism/UsageGuide";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { Waterline } from "@/components/ui/Waterline";
import { PRICE_PER_FLUSH, formatVnd } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cơ chế sản phẩm & Hướng dẫn 3D",
  description:
    "Khám phá viên nén GlucoScent rỗng lõi qua mô hình 3D, cách sản phẩm hoạt động và hướng dẫn sử dụng 4 bước với bồn cầu 3D tương tác.",
  alternates: { canonical: "/co-che-san-pham" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "GlucoScent",
    url: "/co-che-san-pham",
    title: "Cơ chế sản phẩm & Hướng dẫn 3D · GlucoScent",
    description: "Khám phá viên nén GlucoScent rỗng lõi qua mô hình 3D, cách sản phẩm hoạt động và hướng dẫn sử dụng 4 bước với bồn cầu 3D tương tác.",
  },
};

const SUB_NAV = [
  { href: "#san-pham", label: "Sản phẩm 3D" },
  { href: "#co-che", label: "Cách hoạt động" },
  { href: "#huong-dan", label: "Hướng dẫn 4 bước" },
  { href: "#vong-doi", label: "Vòng đời viên nén" },
  { href: "#luu-y", label: "Lưu ý" },
];

export default function MechanismPage() {
  return (
    <>
      <PageHero
        eyebrow="Cơ chế sản phẩm"
        title="Nằm yên trong két nước, làm việc thầm lặng sau mỗi lần xả."
        description="Từ viên nén trắng rỗng lõi đến tín hiệu đổi màu dễ quan sát — tìm hiểu GlucoScent hoạt động thế nào và cách sử dụng đúng qua mô phỏng 3D tương tác."
        items={SUB_NAV}
        aside={
          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-200/80 text-center">
            {[
              [formatVnd(PRICE_PER_FLUSH), "mỗi lần xả"],
              ["20–30s", "đọc kết quả"],
              ["5 mức", "cột màu"],
            ].map(([value, label]) => (
              <div key={label} className="bg-white/90 px-3 py-4">
                <dt className="sr-only">{label}</dt>
                <dd>
                  <p className="text-xl font-extrabold text-brand">{value}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">{label}</p>
                </dd>
              </div>
            ))}
          </dl>
        }
      />
      <ProductShowcase />
      <HowItWorks />

      <section id="huong-dan" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <SectionHeading
          eyebrow="Hướng dẫn sử dụng 3D"
          title="Hướng dẫn sử dụng 4 bước trực quan."
          description="Chọn từng bước để xem mô phỏng trên bồn cầu 3D. Ở bước 4, bấm hoặc kéo trên cột màu đối chiếu để xem màu nước thay đổi tương ứng."
        />
        <div className="mt-10">
          <UsageGuide />
        </div>
      </section>

      <section id="vong-doi" className="relative border-t border-slate-200/80">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <SectionHeading
            eyebrow="Vòng đời viên nén"
            title="Lên tới 500 lần xả — rồi tự tan."
            description="Kéo thanh trượt hoặc bấm tua nhanh để xem vòng đời một viên: từ lúc thả viên mới, tan dần đều qua từng lần xả, nhắc thay viên qua Zalo OA đến khi viên nén tự tiêu sinh học."
          />
          <Reveal className="mt-10">
            <Lifecycle />
          </Reveal>
        </div>
      </section>

      <div className="relative bg-surface">
        <Waterline className="text-surface" />
        <Precautions />
      </div>
      <div className="bg-surface">
        <CtaBand variant="order" />
      </div>
    </>
  );
}
