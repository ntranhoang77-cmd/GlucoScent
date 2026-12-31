import type { ComponentType } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { PRICE_PER_FLUSH, SITE, formatVnd } from "@/lib/site";
import { NoNeedle, SelfRunning, SmallCost, Uninterrupted } from "./FourIcons";

const ITEMS: Array<{ title: string; text: string; icon: ComponentType }> = [
  { title: "Không lấy máu", text: "Không kim chích, không que thử.", icon: NoNeedle },
  { title: "Không thao tác", text: "Thả một viên vào két nước, viên tự làm việc 24/7.", icon: SelfRunning },
  {
    title: "Không tốn kém",
    text: `Chỉ ${formatVnd(PRICE_PER_FLUSH)}/lần xả: một viên khoảng ${formatVnd(SITE.pricePerTablet)}, dùng lên tới ${SITE.flushesPerTablet} lần xả.`,
    icon: SmallCost,
  },
  { title: "Không gián đoạn", text: "Mỗi lần xả là một lần theo dõi, ngày nào cũng vậy.", icon: Uninterrupted },
];

export function FourNo() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
      <SectionHeading title="Giải pháp “4 KHÔNG”" />
      <ul className="mt-9 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {ITEMS.map((item, i) => {
          const Icon = item.icon;
          return (
            <Reveal as="li" key={item.title} delay={i * 0.09} className="glow flex gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:block sm:p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mist text-brand">
                <Icon />
              </span>
              <div className="sm:mt-5">
                <h3 className="text-lg font-bold leading-snug text-ink">{item.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-soft sm:mt-1.5">{item.text}</p>
              </div>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
