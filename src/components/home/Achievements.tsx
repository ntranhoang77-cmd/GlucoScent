import { Award, Building2, Medal, Sprout, Star, Trophy } from "lucide-react";
import type { ComponentType, CSSProperties } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";

export const AWARDS: Array<{ title: string; event: string; icon: ComponentType<{ className?: string }> }> = [
  {
    title: "Finalist Track 3 MedTech & Digital Health",
    event: "Vinmec Innovation Challenge 2026 (VAMIM 2026)",
    icon: Medal,
  },
  { title: "Top 100", event: "TECHFEST Việt Nam 2026", icon: Star },
  {
    title: "Judges' Special Award",
    event: "Tokyo Global Innovation Challenge (TGIC 2026)",
    icon: Award,
  },
  { title: "Á Quân", event: "CYE Junior Vietnam 2026", icon: Trophy },
  { title: "Top 5", event: "Social Innovation Launch 2026", icon: Sprout },
];

export const PARTNERS = ["Trung tâm FIIS (ĐH Ngoại thương)", "Vườn ươm APEC", "CTCP Dược phẩm Huy Hoàng"];

export function Achievements() {
  return (
    <section id="thanh-tich" className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-24">
      <SectionHeading title="Được ghi nhận tại các sân chơi đổi mới sáng tạo." />

      <ul className="mt-9 grid gap-px overflow-clip rounded-3xl border border-slate-200/80 bg-slate-200/80 sm:grid-cols-2 lg:grid-cols-5">
        {AWARDS.map((a, i) => {
          const Icon = a.icon;
          return (
            <Reveal
              as="li"
              effect="parts"
              key={a.event}
              style={{ "--n": i } as CSSProperties}
              className="flex gap-4 bg-white p-5 sm:block sm:p-6 sm:last:col-span-2 lg:[--d:calc(var(--n)*0.1)] lg:last:col-span-1"
            >
              <span className="part-pop flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist text-brand">
                <Icon className="h-5 w-5" />
              </span>
              <div className="sm:mt-5">
                <p className="text-[17px] font-bold leading-snug text-ink">{a.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft sm:mt-2">{a.event}</p>
              </div>
            </Reveal>
          );
        })}
      </ul>

      <Reveal className="mt-4 flex flex-col gap-3.5 rounded-3xl border border-slate-200/80 bg-surface p-5 sm:mt-6 sm:flex-row sm:items-center sm:gap-4 sm:p-6">
        <p className="flex shrink-0 items-center gap-2 text-sm font-semibold text-ink">
          <Building2 className="h-4 w-4 text-accent" aria-hidden />
          Đồng hành & ươm tạo
        </p>
        <ul className="flex flex-wrap gap-2">
          {PARTNERS.map((p) => (
            <li key={p} className="rounded-full border border-slate-200/80 bg-white px-4 py-2 text-sm font-medium text-ink-soft">
              {p}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
