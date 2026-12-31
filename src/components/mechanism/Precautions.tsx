import { Archive, Baby, ChevronDown, CircleSlash, Hand, Pill, Siren, SprayCan, Utensils, type LucideIcon } from "lucide-react";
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
  SAFETY,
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

const SAFETY_ICONS: Record<(typeof SAFETY)[number]["id"], LucideIcon> = {
  swallow: Utensils,
  children: Baby,
  cleaner: SprayCan,
  hands: Hand,
  store: Archive,
};

const GROUP = "text-[1.35rem] font-bold leading-snug tracking-tight text-ink";

/** Mỗi trường hợp là một dòng, bấm để xem lý do và nên làm gì. */
function FalseCases({ title, text, cases, delay }: { title: string; text: string; cases: FalseCase[]; delay?: number }) {
  return (
    <Reveal delay={delay} className="rounded-3xl border border-slate-200/80 bg-white px-5 pb-2 pt-5 shadow-sm sm:px-6">
      <h4 className="text-[17px] font-bold text-ink">{title}</h4>
      <p className="mt-0.5 text-[15px] text-ink-soft">{text}</p>
      <div className="mt-3 divide-y divide-slate-200/80 border-t border-slate-200/80">
        {cases.map((c) => (
          <details key={c.title} className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-[15px] font-semibold text-ink marker:hidden [&::-webkit-details-marker]:hidden">
              {c.title}
              <ChevronDown
                className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-300 group-open:rotate-180 group-data-[folding]:rotate-0"
                aria-hidden
              />
            </summary>
            <div className="overflow-clip">
              <p className="pb-4 text-[15px] leading-relaxed text-ink-soft">
                {c.why} <span className="font-medium text-brand-deep">{c.action}</span>
              </p>
            </div>
          </details>
        ))}
      </div>
    </Reveal>
  );
}

export function Precautions() {
  const drug = FALSE_POSITIVES.find((c) => c.own && c.title.includes("SGLT2"));
  const listed = (cases: FalseCase[]) => cases.filter((c) => !c.own);

  return (
    <section id="luu-y" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
      <SectionHeading
        title="Lưu ý để đọc kết quả cho đúng."
        description="GlucoScent chỉ giúp tầm soát cảnh báo sớm ban đầu, không thay thế xét nghiệm hay chẩn đoán. Nước đổi màu chưa chắc là tiểu đường, nước trong chưa chắc là khỏe."
      />

      <h3 className={cn(GROUP, "mt-10")}>Trước khi dùng</h3>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        {drug && (
          <Reveal className="flex gap-4 rounded-3xl border border-amber-300/80 bg-amber-50 p-5 sm:p-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white">
              <Pill className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <h4 className="text-[17px] font-bold leading-snug text-ink">Không dùng khi đang uống thuốc nhóm SGLT2</h4>
              <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">
                {drug.why} {drug.action}
              </p>
            </div>
          </Reveal>
        )}
        <Reveal as="ul" delay={0.08} className="grid content-center gap-x-6 gap-y-3.5 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-6">
          {SAFETY.map((item) => {
            const Icon = SAFETY_ICONS[item.id];
            return (
              <li key={item.id} className={cn("flex items-center gap-3 text-[15px] leading-snug text-ink", item.id === "swallow" && "font-semibold sm:col-span-2")}>
                <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mist text-brand">
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                  {item.id === "swallow" && <CircleSlash className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-white text-rose-600" aria-hidden />}
                </span>
                {item.text}
              </li>
            );
          })}
        </Reveal>
      </div>

      <div id="khi-nao-di-kham" className="mt-12">
        <h3 className={GROUP}>Nên làm gì theo màu nước</h3>
        <ul className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {LEVEL_GUIDES.map((guide, i) => (
            <Reveal as="li" key={guide.tone} delay={i * 0.1} className={cn("rounded-3xl border p-5 sm:p-6", TONE[guide.tone])}>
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
                  Mức {guide.levels.join("–")}: {guide.levels.map((level) => SUGAR_LEVELS[level].toLowerCase()).join(", ")}
                </p>
              </div>
              <h4 className="mt-4 text-[17px] font-bold leading-snug text-ink">{guide.title}</h4>
              <ul className="mt-2 space-y-2 text-[15px] leading-relaxed text-ink-soft">
                {guide.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </ul>
        <Reveal className="mt-4 flex items-center gap-4 rounded-3xl border border-rose-200 bg-rose-50/70 p-4 sm:px-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-600 text-white">
            <Siren className="part-shake h-5 w-5" aria-hidden />
          </span>
          <p className="text-[15px] leading-relaxed text-ink">
            <strong>Gọi 115 ngay</strong> khi có {EMERGENCY_SIGNS}. Đừng chờ đọc lại màu nước.
          </p>
        </Reveal>
      </div>

      <div id="ket-qua-sai" className="mt-12">
        <h3 className={GROUP}>Khi màu nước có thể sai</h3>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
          <FalseCases title="Dương tính giả" text="Nước xanh dù đường huyết có thể không cao." cases={listed(FALSE_POSITIVES)} />
          <FalseCases title="Âm tính giả" text="Nước trong dù vẫn có thể có vấn đề." cases={listed(FALSE_NEGATIVES)} delay={0.08} />
        </div>
      </div>

      <div id="me-bau" className="mt-12">
        <h3 className={GROUP}>Mẹ bầu vẫn dùng được, chỉ cần đọc kết quả khác đi</h3>
        <Reveal as="dl" className="mt-4 grid gap-px overflow-hidden rounded-3xl border border-sky-200/80 bg-sky-200/80 lg:grid-cols-3">
          {PREGNANCY_GUIDE.slice(1).map((item) => (
            <div key={item.title} className="bg-[#f3fafe] p-5 sm:p-6">
              <dt className="text-[17px] font-bold text-ink">{item.title}</dt>
              <dd className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">{item.text}</dd>
            </div>
          ))}
        </Reveal>
      </div>

      <p className="mt-8 text-xs leading-relaxed text-slate-500">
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
    </section>
  );
}
