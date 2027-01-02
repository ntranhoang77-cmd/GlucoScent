import { Archive, Baby, ChevronDown, CircleSlash, Hand, Siren, SprayCan, TriangleAlert, Utensils, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Bowl } from "@/components/ui/Bowl";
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

/** Dải tiêu đề đậm dần theo mức cần làm gấp, màu dịu; màu đặc duy nhất là đỏ của "Gọi 115". */
const STRIP: Record<AdviceTone, string> = {
  ok: "bg-mist/70 text-brand-deep",
  watch: "bg-sky-200/80 text-brand-deep",
  soon: "bg-amber-200/80 text-amber-950",
};

const SAFETY_ICONS: Record<(typeof SAFETY)[number]["id"], LucideIcon> = {
  swallow: Utensils,
  children: Baby,
  cleaner: SprayCan,
  hands: Hand,
  store: Archive,
};

/** Một nhóm lưu ý: tên nhóm ở cột trái, nội dung ở cột phải. `wide`: nội dung trải hết chiều ngang. */
function Group({ id, title, wide, children }: { id?: string; title: string; wide?: boolean; children: ReactNode }) {
  return (
    <div
      id={id}
      className={cn(
        "mt-10 grid gap-x-12 gap-y-5 border-t border-slate-200 pt-8 sm:mt-14 sm:pt-12",
        !wide && "lg:grid-cols-[minmax(0,3.4fr)_minmax(0,9fr)]",
      )}
    >
      <h3 className="text-balance text-group text-ink">{title}</h3>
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
      <h4 className="text-item text-ink">{title}</h4>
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

export function Precautions() {
  const drug = FALSE_POSITIVES.find((c) => c.own && c.title.includes("SGLT2"));
  const listed = (cases: FalseCase[]) => cases.filter((c) => !c.own);
  const pregnancy = PREGNANCY_GUIDE.slice(1);

  return (
    <section id="luu-y" className="wrap section-y">
      <SectionHeading
        title="Lưu ý khi dùng và đọc kết quả"
        description="GlucoScent chỉ giúp tầm soát cảnh báo sớm ban đầu, không thay thế xét nghiệm hay chẩn đoán. Nước đổi màu chưa chắc là tiểu đường, nước trong chưa chắc là khỏe."
      />

      <Group title="Trước khi dùng">
        {drug && (
          <Reveal>
            <CareCard
              strip={STRIP.soon}
              title={
                <>
                  <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden />
                  <span className="text-balance">Không dùng khi đang uống thuốc nhóm SGLT2</span>
                </>
              }
            >
              <p className="max-w-[70ch] text-body text-ink-soft">
                {drug.why} {drug.action}
              </p>
            </CareCard>
          </Reveal>
        )}
        <Reveal as="ul" effect="parts" className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {SAFETY.map((item) => {
            const Icon = SAFETY_ICONS[item.id];
            return (
              <li key={item.id} className={cn("flex items-start gap-3.5 text-body text-ink", item.id === "swallow" && "font-semibold sm:col-span-2")}>
                <span className="relative mt-0.5 shrink-0 text-accent">
                  <Icon className="h-5.5 w-5.5" aria-hidden />
                  {item.id === "swallow" && <CircleSlash className="absolute -bottom-1.5 -right-1.5 h-4 w-4 rounded-full bg-white text-red-700" aria-hidden />}
                </span>
                {item.text}
              </li>
            );
          })}
        </Reveal>
      </Group>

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
    </section>
  );
}
