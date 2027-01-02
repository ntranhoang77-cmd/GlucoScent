"use client";

import { ChevronRight } from "lucide-react";
import type { CSSProperties } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading, Split } from "@/components/ui/Section";
import { Waterline } from "@/components/ui/Waterline";
import { LogoMark } from "@/components/layout/Logo";
import { openAssistant } from "@/lib/assistantBus";

const QUESTIONS = [
  "Dấu hiệu của bệnh tiểu đường là gì?",
  "Đường huyết lúc đói 110 có cao không?",
  "HbA1c 6,2% nghĩa là gì?",
  "Hạ đường huyết thì xử trí thế nào?",
  "Tiểu đường ăn trái cây được không?",
  "Mang thai mà nước xanh thì sao?",
];

function ask(question: string) {
  if (!openAssistant(question)) window.location.assign("/hoi-dap-dang-ky#hoi-dap");
}

/** Câu hỏi hay gặp về bệnh tiểu đường: bấm vào là trợ lý mở ra và trả lời ngay. */
export function AskList() {
  return (
    <section aria-labelledby="hoi-tro-ly" className="relative border-b border-slate-200/80 bg-surface">
      <Waterline className="text-surface" />
      <Split className="wrap section-y">
        <SectionHeading id="hoi-tro-ly" title="Hỏi trợ lý về bệnh tiểu đường" description="Bấm một câu để hỏi ngay." />
        <div className="overflow-clip rounded-stage border border-slate-200/80 bg-white">
          {/* Cùng kiểu với đầu khung trò chuyện (ask/AIChat.tsx) */}
          <p className="night flex items-center gap-3.5 px-5 py-4 sm:px-6">
            <LogoMark className="h-11 w-11 shadow-[0_0_0_1px_rgb(111_227_255/0.45)]" />
            <span>
              <span className="block text-item text-white">Trợ lý GlucoScent</span>
              <span className="block text-note text-night-ink">Trả lời bằng tiếng Việt, có dẫn nguồn</span>
            </span>
          </p>
          <Reveal as="ul" effect="parts" className="divide-y divide-slate-200">
            {QUESTIONS.map((q, i) => (
              <li key={q}>
                <button
                  type="button"
                  onClick={() => ask(q)}
                  className="group flex min-h-15 w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-mist/50 sm:px-6"
                >
                  <span style={{ "--d": 0.1 + i * 0.05 } as CSSProperties} className="part text-balance text-item font-medium text-ink group-hover:text-brand">
                    {q}
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" aria-hidden />
                </button>
              </li>
            ))}
          </Reveal>
        </div>
      </Split>
    </section>
  );
}
