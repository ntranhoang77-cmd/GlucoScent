"use client";

import { MessageCircleQuestion } from "lucide-react";
import type { CSSProperties } from "react";
import { SectionHeading } from "@/components/ui/Section";
import { openAssistant } from "@/lib/assistantBus";
import { at } from "@/lib/scrub";
import "./home.css";

const ROWS = [
  [
    "Dấu hiệu của bệnh tiểu đường là gì?",
    "Đường huyết lúc đói 110 có cao không?",
    "Tiểu đường ăn trái cây được không?",
    "HbA1c 6,2% nghĩa là gì?",
    "Tiền tiểu đường có trở lại bình thường được không?",
    "Bố mẹ bị tiểu đường thì mình có bị không?",
  ],
  [
    "Hạ đường huyết thì xử trí thế nào?",
    "Mang thai mà nước xanh thì sao?",
    "Ăn phở, bún có làm tăng đường huyết không?",
    "Kiến bu nước tiểu có phải tiểu đường không?",
    "Người tiểu đường nên tập gì?",
    "Nhà 4 người dùng một viên được bao lâu?",
  ],
];

function ask(question: string) {
  if (!openAssistant(question)) window.location.assign("/hoi-dap-dang-ky#hoi-dap");
}

function Row({ questions, reverse }: { questions: string[]; reverse: boolean }) {
  const list = (copy: boolean) => (
    // Bản thứ hai chỉ để dải chạy liền mạch: ẩn với trình đọc màn hình và bàn phím.
    <ul aria-hidden={copy || undefined} inert={copy || undefined} className="flex shrink-0 gap-3 pr-3">
      {questions.map((q) => (
        <li key={q}>
          <button
            type="button"
            onClick={() => ask(q)}
            className="flex min-h-12 items-center gap-2.5 whitespace-nowrap rounded-full border border-slate-200/80 bg-white px-5 text-[15px] font-medium text-ink shadow-sm transition hover:border-sky-300 hover:text-brand"
          >
            <MessageCircleQuestion className="h-4 w-4 text-accent" aria-hidden />
            {q}
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee py-1.5">
      <div className="marquee-track" data-reverse={reverse} style={{ "--speed": reverse ? "70s" : "58s" } as CSSProperties}>
        {list(false)}
        {list(true)}
      </div>
    </div>
  );
}

/** Dải câu hỏi hay gặp: bấm vào là trợ lý mở ra và trả lời ngay. */
export function QuestionMarquee() {
  return (
    <section className="overflow-x-clip pb-20 pt-4 sm:pb-24 sm:pt-6">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          align="center"
          eyebrow="Trợ lý GlucoScent"
          title="Thắc mắc về tiểu đường? Bấm để hỏi ngay."
          description="Trả lời bằng tiếng Việt, có dẫn nguồn: dấu hiệu, chỉ số xét nghiệm, ăn uống, vận động và cách dùng sản phẩm."
        />
      </div>
      <div className="mt-10 space-y-2" data-scroll="cover">
        {ROWS.map((questions, i) => (
          <div key={i} className="scrub" style={at(i % 2 ? "slide-right" : "slide-left", 0, 1)}>
            <Row questions={questions} reverse={i % 2 === 1} />
          </div>
        ))}
      </div>
    </section>
  );
}
