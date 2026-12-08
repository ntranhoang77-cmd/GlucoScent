import { Clock3, Leaf, Syringe, Wallet } from "lucide-react";
import type { ComponentType } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";

const ITEMS: Array<{
  title: string;
  lead: string;
  body: string;
  icon: ComponentType<{ className?: string }>;
  crossed?: boolean;
}> = [
  {
    title: "Không lấy máu",
    lead: "Xóa bỏ nỗi sợ kim tiêm",
    body: "Quan sát màu nước ngay trong lòng bồn cầu — không chích máu, không que thử.",
    icon: Syringe,
    crossed: true,
  },
  {
    title: "Không thao tác",
    lead: "Tự động 24/7 trong két nước",
    body: "Thả một viên mỗi tháng, mọi thứ diễn ra tự động sau mỗi lần xả.",
    icon: Clock3,
  },
  {
    title: "Không tốn kém",
    lead: "~80.000 VNĐ/tháng cho ~400–500 lần xả",
    body: "Chỉ khoảng 160–200 đồng cho mỗi lần theo dõi sức khỏe.",
    icon: Wallet,
  },
  {
    title: "Thân thiện môi trường",
    lead: "Tự tiêu sinh học trong 30 ngày",
    body: "Zero Medical Waste — không để lại que thử, kim chích hay rác thải y tế.",
    icon: Leaf,
  },
];

export function FourNo() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
      <SectionHeading
        eyebrow="Điểm nổi bật"
        title={<>Giải pháp “4 KHÔNG” &amp; bền vững</>}
        description="Thiết kế để việc theo dõi sức khỏe hòa vào sinh hoạt thường ngày của cả gia đình — không thêm một thao tác nào."
      />
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map((item, i) => {
          const Icon = item.icon;
          return (
            <Reveal as="li" key={item.title} delay={i * 0.07} className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-sky-200">
              <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-mist text-brand">
                <Icon className="h-6 w-6" />
                {item.crossed && (
                  <span aria-hidden className="absolute h-[2px] w-8 rotate-45 rounded-full bg-brand ring-2 ring-mist" />
                )}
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
