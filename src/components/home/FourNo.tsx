import type { ComponentType } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { PRICE_PER_FLUSH, SITE, formatVnd } from "@/lib/site";
import { NoNeedle, SelfRunning, SmallCost, Uninterrupted } from "./FourIcons";
import "./home.css";

const ITEMS: Array<{
  title: string;
  lead: string;
  body: string;
  icon: ComponentType;
}> = [
  {
    title: "Không lấy máu",
    lead: "Xóa bỏ nỗi sợ kim tiêm",
    body: "Quan sát màu nước ngay trong lòng bồn cầu — không chích máu, không que thử.",
    icon: NoNeedle,
  },
  {
    title: "Không thao tác",
    lead: "Tự động 24/7 trong két nước",
    body: "Thả một viên vào két nước, mọi thứ diễn ra tự động sau mỗi lần xả.",
    icon: SelfRunning,
  },
  {
    title: "Không tốn kém",
    lead: `Chỉ ${formatVnd(PRICE_PER_FLUSH)} cho mỗi lần xả`,
    body: `Một viên khoảng ${formatVnd(SITE.pricePerMonth)} dùng được lên tới ${SITE.flushesPerTablet} lần xả.`,
    icon: SmallCost,
  },
  {
    title: "Không gián đoạn",
    lead: "Theo dõi liên tục mỗi ngày",
    body: `Mỗi lần xả là một lần theo dõi — lên tới ${SITE.flushesPerTablet} lần cho mỗi viên. Zalo OA nhắc thay viên kịp thời để không bỏ lỡ.`,
    icon: Uninterrupted,
  },
];

export function FourNo() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
      <SectionHeading
        eyebrow="Điểm nổi bật"
        title="Giải pháp “4 KHÔNG”"
        description="Thiết kế để việc theo dõi sức khỏe hòa vào sinh hoạt thường ngày của cả gia đình — không thêm một thao tác nào."
      />
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map((item, i) => {
          const Icon = item.icon;
          return (
            <Reveal as="li" key={item.title} delay={i * 0.09} className="glow rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mist text-brand">
                <Icon />
              </span>
              <h3 className="mt-5 text-lg font-bold text-ink">{item.title}</h3>
              <p className="mt-1 text-[15px] font-semibold text-accent-ink">{item.lead}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{item.body}</p>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
