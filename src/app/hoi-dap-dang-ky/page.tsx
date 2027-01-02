import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Package, Palette, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { AIChat } from "@/components/ask/AIChat";
import { FAQ } from "@/components/ask/FAQ";
import { PhotoCard } from "@/components/ask/PhotoCard";
import { RegisterForm } from "@/components/ask/RegisterForm";
import { FaqJsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { Waterline } from "@/components/ui/Waterline";
import { PRICE_PER_FLUSH, formatVnd } from "@/lib/site";

const DESCRIPTION =
  "Hỏi trợ lý GlucoScent về tiểu đường, chỉ số xét nghiệm, ăn uống, cách dùng và quét màu nước từ ảnh; đặt trước bộ trải nghiệm GlucoScent kèm nhắc lịch thay viên qua Zalo OA.";

export const metadata: Metadata = {
  title: "Hỏi đáp AI & Đăng ký mua",
  description: DESCRIPTION,
  alternates: { canonical: "/hoi-dap-dang-ky" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "GlucoScent",
    url: "/hoi-dap-dang-ky",
    title: "Hỏi đáp AI & Đăng ký mua · GlucoScent",
    description: DESCRIPTION,
  },
};

const SUB_NAV = [
  { href: "#hoi-dap", label: "Trợ lý AI" },
  { href: "#cau-hoi", label: "Câu hỏi thường gặp" },
  { href: "#dang-ky", label: "Đăng ký mua" },
];

const KIT = [
  { icon: Package, title: "Viên nén GlucoScent", text: "Số viên theo gói bạn chọn." },
  { icon: Palette, title: "Thẻ cột màu đối chiếu", text: "5 mức màu để so bằng mắt." },
];

export default function AskAndRegisterPage() {
  return (
    <>
      <FaqJsonLd />
      <PageHero
        title="Hỏi đáp và đăng ký"
        description="Trợ lý GlucoScent trả lời ngay, phần sức khỏe có dẫn nguồn để bạn kiểm tra."
        items={SUB_NAV}
      />

      <section id="hoi-dap" aria-labelledby="hoi-dap-title" className="wrap pb-14 pt-6 sm:pb-20 sm:pt-10">
        <h2 id="hoi-dap-title" className="sr-only">
          Hỏi trợ lý GlucoScent
        </h2>
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-5">
          <Reveal>
            <AIChat />
          </Reveal>
          <Reveal delay={0.08} className="grid gap-4 lg:gap-5">
            <PhotoCard />
            <FAQ />
          </Reveal>
        </div>
      </section>

      <section id="dang-ky" className="relative bg-surface">
        <Waterline className="text-surface" />
        {/* Điện thoại: lời giới thiệu, form, rồi mới tới hộp sản phẩm. Máy tính: hộp sản phẩm nằm dưới lời giới thiệu. */}
        <div className="wrap section-y grid grid-cols-1 gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:grid-rows-[auto_1fr]">
          <div>
            <SectionHeading
              title={"Đặt trước bộ trải\u00a0nghiệm GlucoScent"}
              description={`Chỉ ${formatVnd(PRICE_PER_FLUSH)} cho mỗi lần xả. Đặt trước chưa phải trả tiền: đội ngũ GlucoScent sẽ gọi hoặc nhắn Zalo để xác nhận đơn, phí giao và ngày giao.`}
            />
            <Reveal delay={0.06} className="mt-6 flex gap-3 rounded-box border border-amber-300/70 bg-amber-50 p-4">
              <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden />
              <p className="text-body text-amber-950">
                Không dùng khi đang uống thuốc nhóm SGLT2.{" "}
                <Link href="/co-che-san-pham#luu-y" className="whitespace-nowrap font-semibold underline decoration-amber-500 underline-offset-4 hover:decoration-amber-800">
                  Đọc lưu ý
                </Link>
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.05} className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <RegisterForm />
          </Reveal>

          <Reveal delay={0.06} className="overflow-hidden rounded-stage border border-slate-200/80 bg-white lg:sticky lg:top-32 lg:self-start">
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
            <img
              src="/media/san-pham-v1.webp"
              width={1100}
              height={660}
              alt="Hộp GlucoScent màu xanh đậm và viên nén trắng lấm tấm hạt xanh"
              loading="lazy"
              decoding="async"
              className="aspect-[5/3] w-full object-cover"
            />
            <div className="p-5 sm:p-6">
              <h3 className="text-group text-ink">Trong mỗi hộp</h3>
              <ul className="mt-4 space-y-4">
                {KIT.map((k, i) => {
                  const Icon = k.icon;
                  return (
                    <li key={k.title} className="flex gap-4">
                      <span style={{ "--d": 0.35 + i * 0.15 } as CSSProperties} className="part-pop mt-0.5 shrink-0 text-accent">
                        <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                      </span>
                      <div>
                        <p className="text-body font-semibold text-ink">{k.title}</p>
                        <p className="text-body text-ink-soft">{k.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
