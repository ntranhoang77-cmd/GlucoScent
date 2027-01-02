import { Award, Medal, Sprout, Star, Trophy } from "lucide-react";
import type { ComponentType, CSSProperties } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading, Split } from "@/components/ui/Section";

export const AWARDS: Array<{ title: string; event: string; icon: ComponentType<{ className?: string }> }> = [
  {
    title: "Finalist Track 3 MedTech & Digital Health",
    event: "Vinmec Innovation Challenge 2026 (VAMIM\u00a02026)",
    icon: Medal,
  },
  { title: "Top 100", event: "TECHFEST Việt Nam 2026", icon: Star },
  {
    title: "Judges' Special Award",
    event: "Tokyo Global Innovation Challenge (TGIC\u00a02026)",
    icon: Award,
  },
  { title: "Á Quân", event: "CYE Junior Vietnam 2026", icon: Trophy },
  { title: "Top 5", event: "Social Innovation Launch 2026", icon: Sprout },
];

export const PARTNERS = ["Trung tâm FIIS (ĐH Ngoại thương)", "Vườn ươm APEC", "CTCP Dược phẩm Huy Hoàng"];

/** Danh sách giải thưởng và đơn vị đồng hành, mỗi dòng một mục. */
export function Achievements() {
  return (
    <section id="thanh-tich" className="wrap section-y">
      <Split className="lg:grid-rows-[auto_1fr]">
        <SectionHeading title="Thành tích" />

        <Reveal as="ul" effect="parts" className="divide-y divide-slate-200 border-y border-slate-200 lg:row-span-2 lg:-mt-1">
          {AWARDS.map((a, i) => {
            const Icon = a.icon;
            return (
              <li key={a.event} className="flex gap-4 py-4 sm:items-center sm:py-5">
                <span style={{ "--d": i * 0.07 } as CSSProperties} className="part-pop mt-0.5 shrink-0 text-accent sm:mt-0">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <div className="grid flex-1 gap-x-6 sm:grid-cols-2 sm:items-center">
                  <p className="text-item text-ink">{a.title}</p>
                  <p className="text-body text-ink-soft">{a.event}</p>
                </div>
              </li>
            );
          })}
        </Reveal>

        <div className="lg:self-end">
          <h3 className="text-item text-ink">Đồng hành và ươm tạo</h3>
          <ul className="mt-2 space-y-1 text-body text-ink-soft">
            {PARTNERS.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </Split>
    </section>
  );
}
