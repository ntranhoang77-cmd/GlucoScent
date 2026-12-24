import { Info, Palette, Sparkle, Waves } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { Waterline } from "@/components/ui/Waterline";
import { COLOR_SCALE } from "@/lib/site";

const PHASES = [
  {
    icon: Waves,
    title: "Hòa tan ổn định trong két nước",
    text: "Viên nén nằm yên ở góc két và tan dần đều qua từng lần xả — dùng được lên tới 500 lần xả.",
    when: "Liên tục 24/7",
  },
  {
    icon: Sparkle,
    title: "Phủ lớp enzym lòng bồn cầu",
    text: "Mỗi lần xả, dòng nước tráng đều và để lại lớp enzym phủ lòng bồn cầu — hoàn toàn tự động, không cần chạm tay.",
    when: "Sau mỗi lần xả",
  },
  {
    icon: Palette,
    title: "Tự động đổi màu khi có dấu hiệu",
    text: "Nếu nước tiểu có dấu hiệu chứa đường, nước trong lòng bồn cầu chuyển sang tông xanh sau khoảng 20–30 giây. Màu càng đậm, dấu hiệu thay đổi càng rõ.",
    when: "20–30 giây",
  },
];

export function HowItWorks() {
  return (
    <section id="co-che" className="relative border-b border-slate-200/80 bg-surface">
      <Waterline className="text-surface" />
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <SectionHeading
          eyebrow="Cách hoạt động"
          title="Ba nhịp thầm lặng, một tín hiệu dễ nhìn."
          description="GlucoScent hoạt động hoàn toàn thụ động trong sinh hoạt hằng ngày. Bạn chỉ cần quan sát màu nước — không cần dụng cụ hay thao tác đo."
        />

        <ol className="mt-12 grid gap-4 lg:grid-cols-3">
          {PHASES.map((p, i) => {
            const Icon = p.icon;
            return (
              <Reveal as="li" key={p.title} delay={i * 0.1} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
                <div className="flex items-center gap-3" data-scroll="cover" data-step={i}>
                  <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-mist text-brand">
                    <Icon className="h-6 w-6" />
                    <span aria-hidden className="flow-icon scrub absolute inset-0 flex items-center justify-center bg-brand text-white">
                      <Icon className="h-6 w-6" />
                    </span>
                  </span>
                  <span aria-hidden className="h-1 flex-1 overflow-hidden rounded-full bg-mist">
                    <span className="flow-line scrub block h-full origin-left rounded-full bg-gradient-to-r from-sky-300 to-accent" />
                  </span>
                  <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-brand">{p.when}</span>
                </div>
                <p className="mt-6 text-sm font-semibold text-accent-ink">Nhịp {i + 1}</p>
                <h3 className="mt-1 text-xl font-bold leading-snug text-ink">{p.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{p.text}</p>
                {i === 2 && (
                  <div className="mt-5">
                    <div className="flex h-3 overflow-hidden rounded-full border border-slate-200/80">
                      {COLOR_SCALE.map((c) => (
                        <span key={c.level} className="flex-1" style={{ backgroundColor: c.hex }} />
                      ))}
                    </div>
                    <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
                      <span>Bình thường</span>
                      <span>Thay đổi rõ</span>
                    </div>
                  </div>
                )}
              </Reveal>
            );
          })}
        </ol>

        <Reveal className="mt-6 flex gap-3 rounded-2xl border border-sky-200/80 bg-white p-5">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
          <p className="text-[15px] leading-relaxed text-ink-soft">
            <span className="font-semibold text-ink">Tầm soát — không phải chẩn đoán. </span>
            GlucoScent hỗ trợ phát hiện sớm dấu hiệu ban đầu để bạn chủ động theo dõi. Kết luận về bệnh tiểu đường cần
            dựa trên xét nghiệm và thăm khám tại cơ sở y tế.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
