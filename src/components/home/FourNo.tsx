import type { ComponentType, ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { PRICE_PER_FLUSH, SITE, formatVnd } from "@/lib/site";
import { NoNeedle, SelfRunning, SmallCost, Uninterrupted } from "./FourIcons";

const ITEMS: Array<{ title: string; text: ReactNode; icon: ComponentType }> = [
  { title: "Không lấy máu", text: "Không kim chích, không que thử.", icon: NoNeedle },
  { title: "Không thao tác", text: "Thả một viên vào két nước, viên tự làm việc 24/7.", icon: SelfRunning },
  {
    title: "Không tốn kém",
    text: (
      <>
        <strong className="font-semibold text-ink">Chỉ {formatVnd(PRICE_PER_FLUSH)}/lần xả</strong>: một viên khoảng{" "}
        {formatVnd(SITE.pricePerTablet)}, dùng lên tới {SITE.flushesPerTablet} lần xả.
      </>
    ),
    icon: SmallCost,
  },
  { title: "Không gián đoạn", text: "Mỗi lần xả là một lần theo dõi, ngày nào cũng vậy.", icon: Uninterrupted },
];

export function FourNo() {
  return (
    <section className="wrap section-y">
      <SectionHeading title="Giải pháp “4 KHÔNG”" />
      {/* Một khung bốn ô, ngăn nhau bằng đường kẻ mảnh */}
      <ul className="mt-7 grid gap-px overflow-clip rounded-stage border border-slate-200/80 bg-slate-200/80 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map((item, i) => {
          const Icon = item.icon;
          return (
            <Reveal
              as="li"
              effect="parts"
              key={item.title}
              delay={i * 0.09}
              className="flex gap-5 bg-white p-6 sm:block sm:p-7 lg:px-6 lg:py-8 xl:px-7"
            >
              <span className="part block shrink-0 text-accent">
                <Icon />
              </span>
              <div className="part sm:mt-6">
                <h3 className="text-group text-ink">{item.title}</h3>
                <p className="mt-1.5 text-body text-ink-soft sm:mt-2">{item.text}</p>
              </div>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
