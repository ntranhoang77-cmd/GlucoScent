import { Archive, Baby, ChevronDown, Hand, Pill, Siren, SprayCan, Utensils, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Bowl } from "@/components/ui/Bowl";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { Waterline } from "@/components/ui/Waterline";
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

/** Dải tiêu đề đậm dần theo mức cần làm gấp, màu dịu; màu đặc duy nhất là đỏ của "Gọi 115". */
const STRIP: Record<AdviceTone, string> = {
  ok: "bg-mist/70 text-brand-deep",
  watch: "bg-sky-200/80 text-brand-deep",
  soon: "bg-amber-200/80 text-amber-950",
};

/** Biểu tượng của từng điều; `ban`: điều cấm, có vòng gạch chéo đỏ như trong video hướng dẫn. */
const SAFETY_ICONS: Record<(typeof SAFETY)[number]["id"], { icon: LucideIcon; ban?: boolean }> = {
  swallow: { icon: Utensils, ban: true },
  children: { icon: Baby, ban: true },
  cleaner: { icon: SprayCan, ban: true },
  hands: { icon: Hand },
  store: { icon: Archive },
};

function SafetyMark({ icon: Icon, ban }: { icon: LucideIcon; ban?: boolean }) {
  return (
    <span aria-hidden className="part-pop relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/12 text-white sm:h-14 sm:w-14">
      <Icon className="h-5.5 w-5.5 sm:h-6.5 sm:w-6.5" strokeWidth={1.75} />
      {ban && (
        <svg viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="3.5" className="absolute inset-0 text-coral">
          <circle cx="28" cy="28" r="26.25" />
          <path d="M9.5 9.5 46.5 46.5" />
        </svg>
      )}
    </span>
  );
}

/** Một nhóm lưu ý: tên nhóm ở cột trái, nội dung ở cột phải. `wide`: nội dung trải hết chiều ngang. */
function Group({ id, title, wide, children }: { id?: string; title: string; wide?: boolean; children: ReactNode }) {
  return (
    <div
      id={id}
      className={cn(
        "mt-10 grid gap-x-12 gap-y-5 border-t border-slate-200 pt-8 first:mt-0 first:border-t-0 first:pt-0 sm:mt-14 sm:pt-12",
        !wide && "lg:grid-cols-[minmax(0,3.4fr)_minmax(0,9fr)]",
      )}
    >
      <h3 className="text-balance text-group text-navy">{title}</h3>
      <div>{children}</div>
    </div>
  );
}

/** Thẻ hướng dẫn: dải màu cho biết mức cần làm gấp, bên dưới là việc cần làm. */
function CareCard({ strip, title, children }: { strip: string; title: ReactNode; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-box border border-slate-200/80 bg-white">
      <h4 className={cn("flex items-center gap-3 text-balance px-5 py-3.5 text-item sm:px-6", strip)}>{title}</h4>
      <div className="flex-1 p-5 sm:p-6">{children}</div>
    </div>
  );
}

/** Mỗi trường hợp là một dòng, bấm để xem lý do và nên làm gì. */
function FalseCases({ title, text, cases, delay }: { title: string; text: string; cases: FalseCase[]; delay?: number }) {
  return (
    <Reveal delay={delay} className="self-start rounded-box border border-slate-200/80 bg-white px-5 pb-1 pt-5 sm:px-6">
      <h4 className="text-item text-navy">{title}</h4>
      <p className="text-body text-ink-soft">{text}</p>
      <div className="mt-4 divide-y divide-slate-200/80 border-t border-slate-200/80">
        {cases.map((c) => (
          <details key={c.title} className="group">
            <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-body font-medium text-ink marker:hidden hover:text-brand [&::-webkit-details-marker]:hidden">
              <span className="text-balance">{c.title}</span>
              <ChevronDown
                className="h-5 w-5 shrink-0 text-accent transition-transform duration-300 group-open:rotate-180 group-data-[folding]:rotate-0"
                aria-hidden
              />
            </summary>
            <div className="overflow-clip">
              <p className="pb-4 text-body text-ink-soft">
                {c.why} <span className="font-medium text-brand-deep">{c.action}</span>
              </p>
            </div>
          </details>
        ))}
      </div>
    </Reveal>
  );
}

/** Việc cần biết trước khi dùng: cảnh xanh đêm, thẻ kính như đoạn "Lưu ý" trong video hướng dẫn. */
function BeforeUse() {
  const drug = FALSE_POSITIVES.find((c) => c.own && c.title.includes("SGLT2"));

  return (
    <div className="night">
      <Waterline night className="text-night" />
      <div className="wrap section-y">
        <SectionHeading
          night
          title="Lưu ý khi dùng và đọc kết quả"
          description="GlucoScent chỉ giúp tầm soát cảnh báo sớm ban đầu, không thay thế xét nghiệm hay chẩn đoán. Nước đổi màu chưa chắc là tiểu đường, nước trong chưa chắc là khỏe."
        />
        <div className="mt-7 grid gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-5">
          {drug && (
            <Reveal effect="parts" className="glass rounded-stage p-5 sm:p-7">
              <SafetyMark icon={Pill} ban />
              <h3 className="part mt-5 text-balance text-group">
                Không dùng khi đang uống thuốc <span className="whitespace-nowrap text-amber">nhóm SGLT2</span>
              </h3>
              <p className="part mt-2 text-body text-night-ink">
                {drug.why} {drug.action}
              </p>
            </Reveal>
          )}
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:gap-5">
            {SAFETY.map((item, i) => (
              <Reveal
                as="li"
                effect="parts"
                key={item.id}
                delay={0.08 + i * 0.06}
                className={cn("glass flex items-center gap-4 rounded-stage p-4 text-item text-white sm:p-5", item.id === "swallow" && "sm:col-span-2")}
              >
                <SafetyMark {...SAFETY_ICONS[item.id]} />
                <p className="part">{item.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function Precautions() {
  const listed = (cases: FalseCase[]) => cases.filter((c) => !c.own);
  const pregnancy = PREGNANCY_GUIDE.slice(1);

  return (
    <section id="luu-y">
      <BeforeUse />
      <div className="wrap section-y">
        <Group id="khi-nao-di-kham" title="Nên làm gì theo màu nước" wide>
          <ul className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
            {LEVEL_GUIDES.map((guide, i) => (
              <Reveal as="li" key={guide.tone} delay={i * 0.1}>
                <CareCard strip={STRIP[guide.tone]} title={guide.title}>
                  <ul className="flex gap-7">
                    {guide.levels.map((level) => (
                      <li key={level} className="flex items-center gap-3">
                        <Bowl level={level} className="w-16 sm:w-18" />
                        <p className="text-note text-ink-soft">
                          <span className="block font-semibold text-ink">Mức {level}</span>
                          {SUGAR_LEVELS[level]}
                        </p>
                      </li>
                    ))}
                  </ul>
                  <ul className="mt-5 list-disc space-y-2.5 pl-5 text-body text-ink-soft marker:text-accent">
                    {guide.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </CareCard>
              </Reveal>
            ))}
          </ul>
          <Reveal className="mt-4 grid overflow-hidden rounded-box border border-red-700/30 bg-white lg:mt-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.05fr)]">
            <h4 className="flex items-center gap-3 bg-red-700 px-5 py-3.5 text-item text-white sm:px-6">
              <Siren className="part-shake h-5 w-5 shrink-0" aria-hidden />
              <a href="tel:115" className="hover:underline">
                Gọi 115 ngay
              </a>
            </h4>
            <p className="px-5 py-4 text-body text-ink sm:px-6">Khi có {EMERGENCY_SIGNS}. Đừng chờ đọc lại màu nước.</p>
          </Reveal>
        </Group>

        <Group id="ket-qua-sai" title="Khi màu nước có thể sai">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5">
            <FalseCases title="Dương tính giả" text="Nước xanh dù đường huyết có thể không cao." cases={listed(FALSE_POSITIVES)} />
            <FalseCases title="Âm tính giả" text="Nước trong dù vẫn có thể có vấn đề." cases={listed(FALSE_NEGATIVES)} delay={0.08} />
          </div>
        </Group>

        <Group id="me-bau" title={"Mẹ bầu vẫn dùng được, chỉ\u00a0cần đọc kết quả khác đi"}>
          <Reveal as="dl" className="divide-y divide-slate-200/80 rounded-box border border-slate-200/80 bg-white">
            {pregnancy.map((item, i) => {
              // Mục cuối là lúc phải đi khám ngay nên tô nổi.
              const urgent = i === pregnancy.length - 1;
              return (
                <div key={item.title} className="grid gap-x-6 gap-y-1 px-5 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:px-6 sm:py-5">
                  <dt className={cn("text-item", urgent ? "text-red-700" : "text-ink")}>{item.title}</dt>
                  <dd className={cn("max-w-[65ch] text-body", urgent ? "text-ink" : "text-ink-soft")}>{item.text}</dd>
                </div>
              );
            })}
          </Reveal>
        </Group>

        <p className="mt-10 max-w-[90ch] text-mini text-slate-500">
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
