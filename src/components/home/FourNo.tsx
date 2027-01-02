import type { ComponentType } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { PRICE_PER_FLUSH, SITE, formatVnd } from "@/lib/site";
import { NoNeedle, SelfRunning, SmallCost, Uninterrupted } from "./FourIcons";

const ITEMS: Array<{ title: string; text: string; icon: ComponentType }> = [
  { title: "Không lấy máu", text: "Không kim chích, không que thử.", icon: NoNeedle },
  { title: "Không thao tác", text: "Thả một viên vào két nước, viên tự làm việc 24/7.", icon: SelfRunning },
  { title: "Không gián đoạn", text: "Mỗi lần xả là một lần theo dõi, ngày nào cũng vậy.", icon: Uninterrupted },
];

/** Ba điều "không" xếp thành hàng; "Không tốn kém" đứng riêng thành ô lớn vì giá là điều người xem muốn biết nhất. */
export function FourNo() {
  return (
    <section className="wrap section-y">
      <SectionHeading title="Giải pháp “4 KHÔNG”" />
      <div className="mt-7 grid gap-4 sm:mt-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6">
        <ul className="grid divide-y divide-slate-200/80 rounded-stage border border-slate-200/80 bg-white px-5 sm:px-8">
          {ITEMS.map((item, i) => {
            const Icon = item.icon;
            return (
              <Reveal as="li" effect="parts" key={item.title} delay={i * 0.12} className="flex items-center gap-5 py-6 sm:gap-7 sm:py-8">
                <span className="part-pop orb h-16 w-16 sm:h-20 sm:w-20">
                  <Icon />
                </span>
                <div className="part min-w-0">
                  <h3 className="text-group text-navy">{item.title}</h3>
                  <p className="mt-1 text-body text-ink-soft">{item.text}</p>
                </div>
              </Reveal>
            );
          })}
        </ul>

        <Reveal effect="parts" delay={0.2} className="price flex flex-col justify-between gap-10 rounded-stage p-6 text-white sm:p-9">
          <div className="part flex items-center gap-4">
            <SmallCost />
            <h3 className="text-group">Không tốn kém</h3>
          </div>
          <div className="part">
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="text-item font-medium">Chỉ</span>
              <strong className="text-[clamp(4rem,2.6rem+5.4vw,6.5rem)] font-extrabold leading-none tracking-[-0.04em]">{formatVnd(PRICE_PER_FLUSH)}</strong>
              <span className="text-group font-semibold">/lần xả</span>
            </p>
            <p className="mt-5 max-w-[26rem] text-body text-sky-100">
              Một viên khoảng {formatVnd(SITE.pricePerTablet)}, dùng lên tới {SITE.flushesPerTablet} lần xả.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
