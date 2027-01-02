import { ChevronDown } from "lucide-react";
import { KNOWLEDGE } from "@/lib/knowledge";
import { RichText } from "@/lib/RichText";

export function FAQ() {
  const items = KNOWLEDGE.filter((k) => k.faq);
  return (
    <section id="cau-hoi" aria-labelledby="cau-hoi-title" className="rounded-stage border border-slate-200/80 bg-white px-5 pb-1 pt-5 sm:px-6 sm:pt-6">
      <h2 id="cau-hoi-title" className="text-group text-navy">
        Câu hỏi thường gặp
      </h2>
      <div className="mt-3 divide-y divide-slate-200/80 border-t border-slate-200/80">
        {items.map((item) => (
          <details key={item.id} className="group">
            <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-body font-medium text-ink marker:hidden hover:text-brand [&::-webkit-details-marker]:hidden">
              <span className="text-balance">{item.question}</span>
              <ChevronDown
                className="h-5 w-5 shrink-0 text-accent transition-transform duration-300 group-open:rotate-180 group-data-[folding]:rotate-0"
                aria-hidden
              />
            </summary>
            <div className="overflow-clip">
              <RichText text={item.answer} className="pb-4 text-ui text-ink-soft" />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
