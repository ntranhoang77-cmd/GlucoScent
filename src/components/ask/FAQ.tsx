import { ChevronDown } from "lucide-react";
import { KNOWLEDGE } from "@/lib/knowledge";
import { RichText } from "@/lib/RichText";

export function FAQ() {
  const items = KNOWLEDGE.filter((k) => k.faq);
  return (
    <div id="cau-hoi" className="rounded-[28px] border border-slate-200/80 bg-white p-2 shadow-sm">
      <h2 className="px-4 pb-1 pt-4 text-[17px] font-bold text-ink">Câu hỏi thường gặp</h2>
      <div className="divide-y divide-slate-200/80">
        {items.map((item, i) => (
          <details key={item.id} className="group px-4" open={i === 0}>
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-[15px] font-semibold text-ink marker:hidden [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-300 group-open:rotate-180 group-data-[folding]:rotate-0" aria-hidden />
            </summary>
            <div className="overflow-clip">
              <RichText text={item.answer} className="pb-4 text-[14px] leading-relaxed text-ink-soft" />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
