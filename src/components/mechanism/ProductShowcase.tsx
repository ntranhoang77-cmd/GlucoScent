import { ViewTransition, type CSSProperties } from "react";
import { CircleDot, Droplet, Recycle } from "lucide-react";
import { TabletViewer } from "@/components/three/TabletViewer";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { PRICE_PER_FLUSH, formatVnd } from "@/lib/site";
import { TABLET_SPEC } from "@/lib/tablet";

const SPECS = [
  { label: "Hình dạng", value: "Trụ tròn rỗng lõi" },
  { label: "Đường kính ngoài", value: `${TABLET_SPEC.outerDiameterMm} mm` },
  { label: "Đường kính lõi rỗng", value: `${TABLET_SPEC.innerDiameterMm} mm` },
  { label: "Chiều cao", value: `${TABLET_SPEC.heightMm} mm` },
  { label: "Khối lượng", value: `~${TABLET_SPEC.weightG} g` },
  { label: "Số lần xả", value: `Lên tới ${TABLET_SPEC.maxFlushes} lần` },
  { label: "Chi phí mỗi lần xả", value: `Chỉ ${formatVnd(PRICE_PER_FLUSH)}` },
  { label: "Màu sắc", value: "Trắng tinh khiết" },
];

const NOTES = [
  {
    icon: CircleDot,
    title: "Lõi rỗng, tan đều",
    text: "Nước tiếp xúc cả mặt trong lẫn mặt ngoài để viên nén tan đều qua từng lần xả.",
  },
  {
    icon: Droplet,
    title: "Đặt ở góc két nước",
    text: "Không cần lắp đặt, không chạm vào cơ cấu xả — chỉ thả vào góc két, cách xa ống xả.",
  },
  {
    icon: Recycle,
    title: "Tự tiêu sinh học",
    text: "Viên nén tan hết sau khi dùng, không để lại que thử hay rác thải y tế.",
  },
];

export function ProductShowcase() {
  return (
    <section id="san-pham" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <ViewTransition name="tablet-stage" share="morph" default="none">
          <div className="relative aspect-square w-full overflow-hidden rounded-[36px] border border-slate-200/80 bg-gradient-to-b from-white to-surface shadow-sm">
            <div aria-hidden className="absolute left-1/2 top-[46%] h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-mist/50 blur-2xl" />
            <div className="absolute inset-0">
              <TabletViewer defaultShowSpecs />
            </div>
          </div>
        </ViewTransition>

        <div>
          <SectionHeading
            eyebrow="Sản phẩm 3D"
            title="Viên nén trắng tinh khiết, rỗng lõi."
            description="Xoay mô hình để quan sát mọi góc. Bật “Xem thông số kỹ thuật” để hiển thị kích thước chuẩn của viên nén."
          />
          <Reveal as="dl" className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-200/80">
            {SPECS.map((s, i) => (
              <div key={s.label} style={{ "--d": 0.15 + i * 0.05 } as CSSProperties} className="bg-white px-4 py-3.5">
                <dt className="part text-xs font-medium text-slate-500">{s.label}</dt>
                <dd className="part mt-1 whitespace-nowrap text-[15px] font-semibold text-ink">{s.value}</dd>
              </div>
            ))}
          </Reveal>
          <Reveal as="ul" effect="parts" className="mt-6 space-y-4">
            {NOTES.map((n, i) => {
              const Icon = n.icon;
              return (
                <li key={n.title} style={{ "--d": i * 0.07 } as CSSProperties} className="part flex gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist text-brand">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[15px] font-semibold text-ink">{n.title}</p>
                    <p className="mt-0.5 text-[15px] leading-relaxed text-ink-soft">{n.text}</p>
                  </div>
                </li>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
