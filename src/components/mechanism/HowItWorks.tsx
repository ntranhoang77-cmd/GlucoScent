import { Droplets, Palette, ShieldPlus } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { Waterline } from "@/components/ui/Waterline";
import { at } from "@/lib/scrub";
import { Lifecycle } from "./Lifecycle";

const PHASES = [
  {
    icon: Droplets,
    title: "Tan đều từng chút",
    text: "Lõi rỗng cho nước chạm cả mặt trong lẫn mặt ngoài, nên lần xả nào viên cũng tan một phần nhỏ như nhau.",
  },
  {
    icon: ShieldPlus,
    title: "Phủ enzym lòng bồn cầu",
    text: "Nước xả mang theo enzym và để lại một lớp mỏng khắp lòng bồn.",
  },
  {
    icon: Palette,
    title: "Đổi xanh khi có dấu hiệu",
    text: "Gặp đường trong nước tiểu, nước chuyển sang xanh. Màu càng đậm, dấu hiệu càng rõ.",
  },
];

/** Cách viên hoạt động: hình viên tan dần theo số lần xả, cạnh ba nhịp diễn ra ở mỗi lần xả. */
export function HowItWorks() {
  return (
    <section id="co-che" className="relative border-b border-slate-200/80 bg-surface">
      <Waterline className="text-surface" />
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <SectionHeading title="Ba nhịp thầm lặng, một tín hiệu dễ nhìn." />
        <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
          <div id="vong-doi">
            <Reveal>
              <Lifecycle />
            </Reveal>
          </div>

          <div className="relative" data-scroll="cover">
            {/* Dòng nước chảy từ nhịp này xuống nhịp kế tiếp theo tay cuộn */}
            <span aria-hidden className="absolute bottom-14 left-[1.625rem] top-6 w-1 overflow-hidden rounded-full bg-mist">
              <span className="scrub block h-full origin-top rounded-full bg-gradient-to-b from-sky-300 to-accent" style={at("grow-y", 0.3, 0.6)} />
            </span>
            <ol className="relative space-y-9">
              {PHASES.map((p, i) => {
                const Icon = p.icon;
                return (
                  <Reveal as="li" key={p.title} delay={i * 0.12} className="flex gap-5">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-sky-200/80 bg-white text-brand shadow-sm">
                      <Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <div>
                      <h3 className="text-xl font-bold leading-snug text-ink">{p.title}</h3>
                      <p className="mt-1.5 text-[16px] leading-relaxed text-ink-soft">{p.text}</p>
                    </div>
                  </Reveal>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
