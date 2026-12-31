import type { Metadata } from "next";
import { ViewTransition } from "react";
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
        eyebrow="Cơ chế sản phẩm"
        title="Nằm yên trong két nước, làm việc thầm lặng sau mỗi lần xả."
        description="Viên nén trắng, rỗng lõi, vừa một góc két nước. Dưới đây là cách viên hoạt động, cách dùng đúng và cách đọc màu nước."
        items={SUB_NAV}
        aside={
          <div>
            <ViewTransition name="tablet-stage" share="morph" default="none">
              <div className="relative aspect-square w-full overflow-hidden rounded-[36px] border border-slate-200/80 bg-gradient-to-b from-white to-surface shadow-sm sm:aspect-[1/0.8] lg:aspect-[1/0.82]">
                <div aria-hidden className="absolute left-1/2 top-[46%] h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-mist/60 blur-2xl" />
                <div className="absolute inset-0">
                  <TabletViewer tapOnTouch />
                </div>
              </div>
            </ViewTransition>
            <dl className="mt-3 grid grid-cols-4 divide-x divide-slate-200/80 rounded-2xl border border-slate-200/80 bg-white/90 py-3 text-center">
              {SPECS.map((s) => (
                <div key={s.label} className="px-1">
                  <dt className="text-xs text-ink-soft">{s.label}</dt>
                  <dd className="mt-0.5 whitespace-nowrap text-[15px] font-bold text-ink sm:text-base">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        }
      />

      <HowItWorks />

      <section id="huong-dan" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <SectionHeading title="Hướng dẫn 4 bước trên bồn cầu 3D." />
        <div className="mt-9">
          <UsageGuide />
        </div>
      </section>

      <div className="relative bg-surface">
        <Waterline className="text-surface" />
        <Precautions />
        <CtaBand />
      </div>
    </>
  );
}
