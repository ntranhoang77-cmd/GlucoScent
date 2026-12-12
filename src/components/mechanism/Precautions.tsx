import { Apple, Pill, ShieldCheck, Stethoscope } from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

const CARDS: Array<{
  icon: ComponentType<{ className?: string }>;
  title: string;
  tag?: string;
  tone: "amber" | "blue";
  body: ReactNode;
}> = [
  {
    icon: Pill,
    title: "Tránh dùng Vitamin C liều cao",
    tag: "Phòng âm tính giả",
    tone: "amber",
    body: (
      <>
        Việc bổ sung Vitamin C hàm lượng cao có thể ảnh hưởng đến phản ứng màu, dễ tạo ra{" "}
        <strong className="font-semibold text-ink">âm tính giả</strong> (không đổi màu dù có dấu hiệu).
      </>
    ),
  },
  {
    icon: Apple,
    title: "Tránh thực phẩm làm đổi màu nước tiểu",
    tag: "Phòng dương tính giả",
    tone: "amber",
    body: (
      <>
        Hạn chế ăn <strong className="font-semibold text-ink">thanh long đỏ</strong>, củ dền hoặc các thực phẩm, đồ
        uống, thuốc nhuộm màu nước tiểu trước khi theo dõi vì có thể làm sai lệch quan sát hoặc gây{" "}
        <strong className="font-semibold text-ink">dương tính giả</strong>.
      </>
    ),
  },
  {
    icon: ShieldCheck,
    title: "Lưu ý bảo quản & y tế",
    tone: "blue",
    body: (
      <>
        Bảo quản nơi khô ráo, thoáng mát. Kết quả đổi màu mang tính chất tầm soát cảnh báo sớm tại nhà, không thay thế
        kết luận chẩn đoán của bác sĩ.
      </>
    ),
  },
];

const SEE_DOCTOR = [
  "Nước chuyển xanh lặp lại trong nhiều lần theo dõi.",
  "Có biểu hiện như khát nhiều, tiểu nhiều, mệt mỏi hoặc sụt cân không rõ nguyên nhân.",
  "Bạn có yếu tố nguy cơ (thừa cân, tiền sử gia đình…) và muốn kiểm tra định kỳ.",
];

export function Precautions() {
  return (
    <section id="luu-y" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
      <SectionHeading
        eyebrow="Lưu ý quan trọng"
        title="Lưu ý để đảm bảo kết quả chính xác."
        description="Một vài thói quen nhỏ giúp hạn chế dương tính giả và âm tính giả khi theo dõi tại nhà."
      />

      <ul className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {CARDS.map((c, i) => {
          const Icon = c.icon;
          const amber = c.tone === "amber";
          return (
            <Reveal
              as="li"
              key={c.title}
              delay={i * 0.08}
              className={cn(
                "rounded-3xl border p-6 sm:p-7",
                amber ? "border-amber-200/70 bg-amber-50/50" : "border-sky-200/80 bg-mist/40",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-2xl",
                    amber ? "bg-amber-100 text-amber-700" : "bg-white text-brand",
                  )}
                >
                  <Icon className="h-6 w-6" />
                </span>
                {c.tag && (
                  <span className="rounded-full border border-amber-200 bg-white px-2.5 py-1 text-xs font-semibold text-amber-800">
                    {c.tag}
                  </span>
                )}
              </div>
              <h3 className="mt-5 text-lg font-bold leading-snug text-ink">{c.title}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-ink-soft">{c.body}</p>
            </Reveal>
          );
        })}
      </ul>

      <Reveal className="mt-6 grid grid-cols-1 gap-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-center">
        <div className="flex items-center gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand text-white">
            <Stethoscope className="h-6 w-6" aria-hidden />
          </span>
          <p className="text-lg font-bold leading-snug text-ink">Khi nào nên đến cơ sở y tế?</p>
        </div>
        <ul className="grid gap-2.5 sm:grid-cols-3">
          {SEE_DOCTOR.map((s) => (
            <li key={s} className="rounded-2xl bg-surface px-4 py-3 text-sm leading-relaxed text-ink-soft">
              {s}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
