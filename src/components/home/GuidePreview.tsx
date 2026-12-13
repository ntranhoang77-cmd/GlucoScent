import Link from "next/link";
import { ArrowRight, Droplets, Eye, PackageOpen, Timer } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { COLOR_SCALE } from "@/lib/site";

const STEPS = [
  { icon: PackageOpen, title: "Thả viên nén", text: "Thả 01 viên vào góc két nước, cách xa ống xả." },
  { icon: Droplets, title: "Đợi 10 phút & xả nước", text: "Lớp enzym phủ đều lòng bồn cầu sau lần xả đầu tiên." },
  { icon: Timer, title: "Đợi 20–30 giây", text: "Sau khi đi vệ sinh như bình thường, chờ phản ứng màu." },
  { icon: Eye, title: "Đối chiếu cột màu", text: "So màu nước với thẻ màu đi kèm trong hộp." },
];

export function GuidePreview() {
  return (
    <section className="border-y border-slate-200/80 bg-surface">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Hướng dẫn sử dụng"
            title="Chỉ 4 bước, theo dõi tới 500 lần xả."
            description="Sau khi thả viên nén, việc theo dõi diễn ra tự động mỗi ngày. Xem mô phỏng 3D tương tác để hiểu rõ từng bước."
          />
          <Reveal>
            <Link
              href="/co-che-san-pham#huong-dan"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white shadow-sm transition hover:bg-brand-deep"
            >
              Xem mô phỏng 3D
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Reveal>
        </div>

        <ol className="relative mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <Reveal as="li" key={s.title} delay={i * 0.08} className="relative rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mist text-brand">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="text-sm font-semibold text-accent-ink">Bước {i + 1}</span>
                </div>
                <h3 className="mt-5 text-[17px] font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{s.text}</p>
                {i === 3 && (
                  <div className="mt-4 flex gap-1" aria-hidden>
                    {COLOR_SCALE.map((c) => (
                      <span key={c.level} className="h-3 flex-1 rounded-full border border-slate-200/70" style={{ backgroundColor: c.hex }} />
                    ))}
                  </div>
                )}
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
