import { Baby, Droplet, DropletOff, Hospital, Package, Siren } from "lucide-react";
import type { ComponentType } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import {
  EMERGENCY_SIGNS,
  FALSE_NEGATIVES,
  FALSE_POSITIVES,
  LEVEL_GUIDES,
  MEDICAL_SOURCES,
  PREGNANCY_GUIDE,
  SUGAR_LEVELS,
  type AdviceTone,
  type FalseCase,
} from "@/lib/medical";
import { COLOR_SCALE } from "@/lib/site";

const TONE: Record<AdviceTone, string> = {
  ok: "border-emerald-200/80 bg-emerald-50/50",
  watch: "border-sky-200/80 bg-mist/40",
  soon: "border-amber-200/80 bg-amber-50/60",
};

const SEE_DOCTOR = [
  "Nước chuyển xanh lặp lại trong nhiều lần theo dõi, hoặc xanh dương đến xanh biển đậm.",
  "Khát nhiều, tiểu nhiều, mệt mỏi, nhìn mờ hoặc sụt cân không rõ nguyên nhân, kể cả khi nước trắng.",
  "Bạn có yếu tố nguy cơ (thừa cân, tiền sử gia đình…) và muốn kiểm tra định kỳ.",
];

function FalseCases({
  icon: Icon,
  title,
  description,
  cases,
  delay,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
  cases: FalseCase[];
  delay?: number;
}) {
  return (
    <Reveal delay={delay} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex items-center gap-3.5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mist text-brand">
          <Icon className="h-6 w-6" />
        </span>
        <div>
          <h3 className="text-lg font-bold leading-snug text-ink">{title}</h3>
          <p className="text-sm text-ink-soft">{description}</p>
        </div>
      </div>
      <ul className="mt-5 divide-y divide-slate-100">
        {cases.map((c) => (
          <li key={c.title} className="py-3.5 first:pt-0 last:pb-0">
            <p className="text-[15px] font-semibold text-ink">{c.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">{c.why}</p>
            <p className="mt-1 text-sm leading-relaxed text-brand-deep">
              <span className="font-semibold">Nên làm:</span> {c.action}
            </p>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

export function Precautions() {
  return (
    <section id="luu-y" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
      <SectionHeading
        eyebrow="Lưu ý & hướng dẫn y tế"
        title="Lưu ý để đảm bảo kết quả chính xác."
        description="Nên làm gì ở từng mức màu, khi nào kết quả có thể sai và cách đọc riêng cho mẹ bầu."
      />

      <ul className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {LEVEL_GUIDES.map((guide, i) => (
          <Reveal as="li" key={guide.tone} delay={i * 0.1} className={cn("rounded-3xl border p-6 sm:p-7", TONE[guide.tone])}>
            <div className="flex items-center gap-3">
              <span className="flex" aria-hidden>
                {guide.levels.map((level) => (
                  <span
                    key={level}
                    className="part-pop tint relative -ml-2 h-9 w-9 rounded-full border-2 border-white shadow-sm ring-1 ring-slate-300/70 first:ml-0"
                    style={{ backgroundColor: COLOR_SCALE[level].hex }}
                  />
                ))}
              </span>
              <p className="text-sm font-semibold text-ink-soft">
                Mức {guide.levels.join("–")} · {guide.levels.map((level) => SUGAR_LEVELS[level].toLowerCase()).join(", ")}
              </p>
            </div>
            <h3 className="mt-4 text-lg font-bold leading-snug text-ink">{guide.title}</h3>
            <ul className="mt-2.5 space-y-2 text-[15px] leading-relaxed text-ink-soft">
              {guide.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </Reveal>
        ))}
      </ul>

      <div id="ket-qua-sai" className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
        <FalseCases
          icon={Droplet}
          title="Dương tính giả"
          description="Nước xanh nhưng đường huyết có thể không cao."
          cases={FALSE_POSITIVES}
        />
        <FalseCases
          icon={DropletOff}
          title="Âm tính giả"
          description="Nước vẫn trắng nhưng vẫn có thể có vấn đề."
          cases={FALSE_NEGATIVES}
          delay={0.08}
        />
      </div>

      <div id="me-bau" className="mt-4">
        <Reveal className="rounded-3xl border border-sky-200/80 bg-mist/50 p-6 sm:p-7">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-brand">
              <Baby className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <h3 className="text-lg font-bold leading-snug text-ink">Mẹ bầu vẫn dùng được GlucoScent</h3>
              <p className="text-sm text-ink-soft">Chỉ cần hiểu kết quả theo cách riêng của thai kỳ.</p>
            </div>
          </div>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            {PREGNANCY_GUIDE.map((item) => (
              <div key={item.title} className="rounded-2xl bg-white px-4 py-3.5">
                <dt className="text-[15px] font-semibold text-ink">{item.title}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-ink-soft">{item.text}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      <div id="khi-nao-di-kham" className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Reveal className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand text-white">
              <Hospital className="h-6 w-6" aria-hidden />
            </span>
            <h3 className="text-lg font-bold leading-snug text-ink">Khi nào nên đến cơ sở y tế?</h3>
          </div>
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-3">
            {SEE_DOCTOR.map((s) => (
              <li key={s} className="rounded-2xl bg-surface px-4 py-3 text-sm leading-relaxed text-ink-soft">
                {s}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.08} className="rounded-3xl border border-rose-200 bg-rose-50/70 p-6 sm:p-7">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-600 text-white">
              <Siren className="part-shake h-6 w-6" aria-hidden />
            </span>
            <h3 className="text-lg font-bold leading-snug text-ink">Gọi 115 ngay</h3>
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
            Khi có {EMERGENCY_SIGNS}. Đừng chờ đọc lại màu nước.
          </p>
        </Reveal>
      </div>

      <div className="mt-6 space-y-2 text-sm leading-relaxed text-ink-soft">
        <p className="flex items-start gap-2">
          <Package className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
          Bảo quản viên nén nơi khô ráo, thoáng mát, xa tầm tay trẻ em. Kết quả đổi màu chỉ để tầm soát cảnh báo sớm ban đầu,
          không thay thế kết luận chẩn đoán của bác sĩ.
        </p>
        <p className="text-xs text-slate-500">
          Nguồn tham khảo:{" "}
          {MEDICAL_SOURCES.map((source, i) => (
            <span key={source.href}>
              {i > 0 && "; "}
              <a href={source.href} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-brand">
                {source.label}
              </a>
            </span>
          ))}
          .
        </p>
      </div>
    </section>
  );
}
