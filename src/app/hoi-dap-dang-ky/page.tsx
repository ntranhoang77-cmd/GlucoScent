import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { BellRing, CalendarClock, MessageCircle, Package, Palette, Sparkles } from "lucide-react";
import { AIChat } from "@/components/ask/AIChat";
import { FAQ } from "@/components/ask/FAQ";
import { RegisterForm } from "@/components/ask/RegisterForm";
import { FaqJsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { Waterline } from "@/components/ui/Waterline";
import { PRICE_PER_FLUSH, SITE, formatVnd } from "@/lib/site";

export const metadata: Metadata = {
  title: "Hỏi đáp AI & Đăng ký mua",
  description:
    "Hỏi trợ lý GlucoScent về tiểu đường, chỉ số xét nghiệm, ăn uống, cách dùng và đọc màu nước từ ảnh; đặt trước bộ trải nghiệm GlucoScent kèm nhắc lịch thay viên qua Zalo OA.",
  alternates: { canonical: "/hoi-dap-dang-ky" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "GlucoScent",
    url: "/hoi-dap-dang-ky",
    title: "Hỏi đáp AI & Đăng ký mua · GlucoScent",
    description: "Hỏi trợ lý GlucoScent về tiểu đường, chỉ số xét nghiệm, ăn uống, cách dùng và đọc màu nước từ ảnh; đặt trước bộ trải nghiệm GlucoScent kèm nhắc lịch thay viên qua Zalo OA.",
  },
};

const SUB_NAV = [
  { href: "#hoi-dap", label: "Trợ lý AI" },
  { href: "#cau-hoi", label: "Câu hỏi thường gặp" },
  { href: "#dang-ky", label: "Đăng ký mua" },
];

const KIT = [
  { icon: Package, title: "Viên nén GlucoScent", text: `Mỗi viên dùng lên tới ${SITE.flushesPerTablet} lần xả — chỉ ${formatVnd(PRICE_PER_FLUSH)}/lần xả.` },
  { icon: Palette, title: "Thẻ cột màu đối chiếu", text: "5 mức màu để so sánh nhanh bằng mắt thường." },
];

const ZALO_BENEFITS = [
  { icon: CalendarClock, text: "Nhắc thay viên mới kịp thời, theo dõi không gián đoạn" },
  { icon: Sparkles, text: "Mẹo đọc màu nhanh và lưu ý để kết quả chính xác" },
  { icon: MessageCircle, text: "Kênh hỗ trợ khi bạn cần tư vấn thêm" },
];

export default function AskAndRegisterPage() {
  return (
    <>
      <FaqJsonLd />
      <PageHero
        eyebrow="Hỏi đáp & Đăng ký"
        title="Giải đáp mọi thắc mắc, sẵn sàng đồng hành cùng gia đình bạn."
        description="Hỏi trợ lý GlucoScent về tiểu đường, chỉ số xét nghiệm, ăn uống hay cách dùng sản phẩm, sau đó đặt trước bộ trải nghiệm chỉ trong một phút."
        items={SUB_NAV}
      />

      <section id="hoi-dap" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <SectionHeading
          eyebrow="Trợ lý GlucoScent AI"
          title="Hỏi nhanh, đáp rõ, bằng tiếng Việt."
          description="Hỏi về tiểu đường, chỉ số xét nghiệm, ăn uống, sản phẩm hoặc một câu hỏi chung. Phần sức khỏe có dẫn nguồn để bạn kiểm tra. Trợ lý cũng đọc được màu nước từ ảnh bạn chụp, xử lý ngay trên máy của bạn. Việc chẩn đoán và dùng thuốc vẫn cần bác sĩ."
        />
        <div className="mt-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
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
        <div className="mx-auto grid grid-cols-1 max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-14">
          <div>
            <SectionHeading
              eyebrow="Đăng ký mua"
              title="Đặt trước bộ trải nghiệm GlucoScent."
              description={`Chỉ ${formatVnd(PRICE_PER_FLUSH)} cho mỗi lần xả (${formatVnd(SITE.pricePerMonth)}/tháng). Chọn số tháng phù hợp, đội ngũ GlucoScent sẽ liên hệ xác nhận đơn đặt trước.`}
            />
            <Reveal delay={0.06} className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6">
              <p className="text-sm font-semibold text-ink">Trong mỗi hộp</p>
              <ul className="mt-4 space-y-4">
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
            <Reveal delay={0.12} className="mt-4 rounded-3xl border border-sky-200/80 bg-mist/40 p-6">
              <p className="flex items-center gap-2 text-sm font-semibold text-brand">
                <BellRing className="h-4 w-4" aria-hidden />
                Nhắc lịch thay viên qua Zalo OA
              </p>
              <ul className="mt-4 space-y-3">
                {ZALO_BENEFITS.map((b) => {
                  const Icon = b.icon;
                  return (
                    <li key={b.text} className="flex items-start gap-3 text-[15px] text-ink-soft">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                      {b.text}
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
