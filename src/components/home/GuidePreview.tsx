import Link from "next/link";
import { ArrowRight, Droplets, Eye, PackageOpen, Timer } from "lucide-react";
import type { CSSProperties } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { Waterline } from "@/components/ui/Waterline";
import { at } from "@/lib/scrub";
import { COLOR_SCALE } from "@/lib/site";
import { StoryStage } from "./StoryStage";
import "./home.css";

const STEPS = [
  { icon: PackageOpen, title: "Thả viên nén", text: "Thả 01 viên vào góc két nước, cách xa ống xả." },
  { icon: Droplets, title: "Đợi 10 phút & xả nước", text: "Lớp enzym phủ đều lòng bồn cầu sau lần xả đầu tiên." },
  { icon: Timer, title: "Đợi 20–30 giây", text: "Sau khi đi vệ sinh như bình thường, chờ phản ứng màu." },
  { icon: Eye, title: "Đối chiếu cột màu", text: "So màu nước với thẻ màu đi kèm trong hộp." },
];

/**
 * 4 bước sử dụng, kể theo tay cuộn: khung đứng yên trên màn hình, cảnh minh họa và chữ chạy theo từng bước.
 * Khi máy bật "giảm chuyển động" hoặc màn hình quá thấp thì là 4 thẻ cạnh nhau (home.css).
 */
export function GuidePreview() {
  return (
    <section className="relative border-b border-slate-200/80 bg-surface">
      <Waterline className="text-surface" />
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Hướng dẫn sử dụng"
            title="Chỉ 4 bước, theo dõi tới 500 lần xả."
            description="Sau khi thả viên nén, việc theo dõi diễn ra tự động mỗi ngày. Xem mô phỏng 3D tương tác để hiểu rõ từng bước."
          />
          <Reveal delay={0.3}>
            <Link
              href="/co-che-san-pham#huong-dan"
              className="btn-sheen press inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white shadow-sm transition hover:bg-brand-deep active:scale-[0.97]"
            >
              Xem mô phỏng 3D
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Reveal>
        </div>

        <div className="story mt-12" data-scroll="contain">
          <div className="story-pin">
            <StoryStage />
            <div className="story-bars" aria-hidden>
              {STEPS.map((s, i) => (
                <span key={s.title}>
                  <span className="scrub" style={at("gs-grow-x", i / 4, (i + 1) / 4)} />
                </span>
              ))}
            </div>
            <div className="story-list">
              <span className="story-rail" aria-hidden>
                <span className="scrub" style={at("grow-y", 0, 1)} />
              </span>
              <ol className="story-steps">
                {STEPS.map((s, i) => {
                  const Icon = s.icon;
                  return (
                    <li key={s.title} className="story-step scrub" style={{ "--a": i / 4, "--b": (i + 1) / 4 } as CSSProperties}>
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-mist text-brand">
                          <Icon className="h-5 w-5" aria-hidden />
                        </span>
                        <span className="text-sm font-semibold text-accent-ink">Bước {i + 1}</span>
                      </div>
                      <h3 className="mt-3 text-xl font-bold tracking-tight text-ink">{s.title}</h3>
                      <p className="mt-1.5 text-[16px] leading-relaxed text-ink-soft">{s.text}</p>
                      {i === 3 && (
                        <div className="story-swatches mt-4 flex gap-1" aria-hidden>
                          {COLOR_SCALE.map((c) => (
                            <span key={c.level} className="h-3 flex-1 rounded-full border border-slate-200/70" style={{ backgroundColor: c.hex }} />
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
