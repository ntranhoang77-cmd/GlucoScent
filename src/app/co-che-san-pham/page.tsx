import type { Metadata } from "next";
import { ViewTransition, type CSSProperties } from "react";
import { HowItWorks } from "@/components/mechanism/HowItWorks";
import { Precautions } from "@/components/mechanism/Precautions";
import { UsageGuide } from "@/components/mechanism/UsageGuide";
import { TabletViewer } from "@/components/three/TabletViewer";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/Section";
import { Waterline } from "@/components/ui/Waterline";
import { TABLET_SPEC } from "@/lib/tablet";

const DESCRIPTION =
  "Khám phá viên nén GlucoScent rỗng lõi qua mô hình 3D, cách sản phẩm hoạt động, hướng dẫn sử dụng 4 bước với bồn cầu 3D tương tác và lưu ý khi đọc kết quả.";

export const metadata: Metadata = {
  title: "Cơ chế sản phẩm & Hướng dẫn 3D",
  description: DESCRIPTION,
  alternates: { canonical: "/co-che-san-pham" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "GlucoScent",
    url: "/co-che-san-pham",
    title: "Cơ chế sản phẩm & Hướng dẫn 3D · GlucoScent",
    description: DESCRIPTION,
  },
};

const SUB_NAV = [
  { href: "#co-che", label: "Cách hoạt động" },
  { href: "#huong-dan", label: "Hướng dẫn 4 bước" },
  { href: "#luu-y", label: "Lưu ý" },
];

const SPECS = [
  { label: "Đường kính", value: `${TABLET_SPEC.outerDiameterMm} mm` },
  { label: "Lõi rỗng", value: `${TABLET_SPEC.innerDiameterMm} mm` },
  { label: "Chiều cao", value: `${TABLET_SPEC.heightMm} mm` },
  { label: "Khối lượng", value: `~${TABLET_SPEC.weightG} g` },
];

export default function MechanismPage() {
  return (
    <>
      <PageHero
        id="san-pham"
        title="Cơ chế sản phẩm và cách dùng"
        description="Viên nén trắng, rỗng lõi, vừa một góc két nước. Dưới đây là cách viên hoạt động, cách dùng đúng và cách đọc màu nước."
        items={SUB_NAV}
        aside={
          <ViewTransition name="tablet-stage" share="morph" default="none">
            <div className="relative mx-auto aspect-square w-full max-w-[34rem] lg:max-w-[32rem]">
              <span aria-hidden className="disc absolute inset-[4%]" />
              <div className="absolute inset-0">
                <TabletViewer tapOnTouch />
              </div>
            </div>
          </ViewTransition>
        }
      >
        <dl style={{ "--d": 0.26 } as CSSProperties} className="rise mt-7 grid max-w-xl grid-cols-2 border-t border-sky-200 sm:mt-9">
          {SPECS.map((s) => (
            <div key={s.label} className="flex flex-col-reverse border-b border-sky-200 py-3.5 even:pl-5 even:before:content-none sm:flex-row sm:items-baseline sm:justify-between sm:odd:pr-5">
              <dd className="order-1 text-group text-ink sm:order-2">{s.value}</dd>
              <dt className="order-2 text-note text-ink-soft sm:order-1 sm:text-body">{s.label}</dt>
            </div>
          ))}
        </dl>
      </PageHero>

      <HowItWorks />

      <section id="huong-dan" className="relative border-b border-slate-200/80 bg-surface">
        <Waterline className="text-surface" />
        <div className="wrap section-y">
          <SectionHeading title="Hướng dẫn 4 bước trên bồn cầu 3D" />
          <div className="mt-7 sm:mt-10">
            <UsageGuide />
          </div>
        </div>
      </section>

      <Precautions />
      <CtaBand />
    </>
  );
}
