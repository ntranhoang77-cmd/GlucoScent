import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Package, Palette } from "lucide-react";
import { AIChat } from "@/components/ask/AIChat";
import { FAQ } from "@/components/ask/FAQ";
import { RegisterForm } from "@/components/ask/RegisterForm";
import { FaqJsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { Waterline } from "@/components/ui/Waterline";
import { PRICE_PER_FLUSH, formatVnd } from "@/lib/site";

const DESCRIPTION =
  "Hỏi trợ lý GlucoScent về tiểu đường, chỉ số xét nghiệm, ăn uống, cách dùng và đọc màu nước từ ảnh; đặt trước bộ trải nghiệm GlucoScent kèm nhắc lịch thay viên qua Zalo OA.";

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
        eyebrow="Hỏi đáp & Đăng ký"
        title="Hỏi cho rõ, rồi đặt trước trong một phút."
        description="Trợ lý GlucoScent trả lời ngay, phần sức khỏe có dẫn nguồn để bạn kiểm tra."
        items={SUB_NAV}
      />

      <section id="hoi-dap" aria-labelledby="hoi-dap-title" className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-10">
        <h2 id="hoi-dap-title" className="sr-only">
          Hỏi trợ lý GlucoScent
        </h2>
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <Reveal>
            <AIChat />
          </Reveal>
          <Reveal delay={0.08}>
            <FAQ />
          </Reveal>
        </div>
      </section>

      <section id="dang-ky" className="relative bg-surface">
        <Waterline className="text-surface" />
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-14">
          <div className="lg:sticky lg:top-36 lg:self-start">
            <SectionHeading
              title="Đặt trước bộ trải nghiệm GlucoScent."
              description={`Chỉ ${formatVnd(PRICE_PER_FLUSH)} cho mỗi lần xả. Đặt trước chưa phải trả tiền: đội ngũ GlucoScent sẽ gọi hoặc nhắn Zalo để xác nhận đơn, phí giao và ngày giao.`}
            />
            <Reveal delay={0.06} className="mt-7 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6">
              <h3 className="text-[15px] font-bold text-ink">Trong mỗi hộp</h3>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                {KIT.map((k, i) => {
                  const Icon = k.icon;
                  return (
                    <li key={k.title} className="flex gap-3.5">
                      <span style={{ "--d": 0.35 + i * 0.15 } as CSSProperties} className="part-pop flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist text-brand">
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <div>
                        <p className="text-[15px] font-semibold text-ink">{k.title}</p>
                        <p className="text-sm text-ink-soft">{k.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          </div>
          <Reveal delay={0.05}>
            <RegisterForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
