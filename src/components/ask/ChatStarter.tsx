"use client";

import { ArrowUpRight, Camera } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { LogoMark } from "@/components/layout/Logo";
import { TOPICS, WELCOME } from "@/lib/assistant";
import { RichText } from "@/lib/RichText";
import { cn } from "@/lib/cn";

/** Thứ tự hiện ra sau lời chào (motion.css, phần "Trợ lý chào"). */
const nth = (n: number) => ({ "--n": n }) as CSSProperties;

/** Màn hình mở đầu: trợ lý "gõ" lời chào, rồi mời chọn chủ đề và bấm một câu hỏi mẫu, không cần gõ. */
export function ChatStarter({ onAsk, onPhoto }: { onAsk: (question: string) => void; onPhoto: () => void }) {
  // null: chưa bấm chủ đề nào, các câu hỏi hiện lần lượt sau lời chào. Bấm rồi thì đổi danh sách ngay.
  const [picked, setPicked] = useState<string | null>(null);
  const topic = TOPICS.find((t) => t.id === picked) ?? TOPICS[0];

  return (
    <div className="space-y-4">
      <div className="flex gap-2.5">
        <LogoMark className="mt-0.5 h-7 w-7 shrink-0" />
        <div className="greet relative rounded-2xl rounded-tl-md border border-slate-200/80 bg-white px-4 py-3 text-[15px] leading-relaxed text-ink-soft shadow-sm">
          <RichText text={WELCOME} className="greet-text" />
          <span aria-hidden className="greet-dots">
            {[0, 1, 2].map((i) => (
              <span key={i} className="typing-dot h-2 w-2 rounded-full bg-sky-400" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </span>
        </div>
      </div>

      <div>
        <div role="group" aria-label="Chọn chủ đề" style={nth(0)} className="greet-next no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === topic.id}
              onClick={() => setPicked(t.id)}
              className={cn(
                "min-h-9 shrink-0 rounded-full px-3.5 text-[13px] font-semibold transition",
                t.id === topic.id ? "bg-brand text-white shadow-sm" : "border border-slate-200/80 bg-white text-ink-soft hover:border-sky-300 hover:text-brand",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <ul key={topic.id} className="rise-fast mt-2 space-y-1.5">
          {topic.questions.map((question, i) => (
            <li key={question} className={picked ? undefined : "greet-next"} style={nth(i + 1)}>
              <button
                type="button"
                onClick={() => onAsk(question)}
                className="group flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-left text-[14px] font-medium text-ink transition hover:border-sky-300 hover:text-brand"
              >
                {question}
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-accent" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        onClick={onPhoto}
        style={nth(5)}
        className="greet-next flex w-full items-center gap-3 rounded-2xl border border-sky-200 bg-mist/60 p-3 text-left transition hover:border-sky-300 hover:bg-mist"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand shadow-sm">
          <Camera className="h-5 w-5" aria-hidden />
        </span>
        <span>
          <span className="block text-[14px] font-semibold text-brand">Quét màu nước từ ảnh</span>
          <span className="block text-[13px] text-ink-soft">Xử lý ngay trên máy của bạn, ảnh không bị tải lên.</span>
        </span>
      </button>
    </div>
  );
}
