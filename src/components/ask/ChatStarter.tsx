"use client";

import { Camera, ChevronRight } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { LogoMark } from "@/components/layout/Logo";
import { PHOTO_PRIVACY, TOPICS, WELCOME } from "@/lib/assistant";
import { RichText } from "@/lib/RichText";
import { cn } from "@/lib/cn";

/** Thứ tự hiện ra sau lời chào (motion.css, phần "Trợ lý chào"). */
const nth = (n: number) => ({ "--n": n }) as CSSProperties;

/**
 * Màn hình mở đầu: trợ lý "gõ" lời chào ở trên, câu hỏi mẫu nằm ngay trên ô nhập, bấm là hỏi.
 * `onPhoto`: có thì thêm lối mở hộp đọc ảnh (trang hỏi đáp đã có ô riêng nên không cần).
 */
export function ChatStarter({ onAsk, onPhoto }: { onAsk: (question: string) => void; onPhoto?: () => void }) {
  // null: chưa bấm chủ đề nào, các câu hỏi hiện lần lượt sau lời chào. Bấm rồi thì đổi danh sách ngay.
  const [picked, setPicked] = useState<string | null>(null);
  const topic = TOPICS.find((t) => t.id === picked) ?? TOPICS[0];

  return (
    <div className="flex min-h-full flex-col justify-between gap-4">
      <div className="flex gap-2.5">
        <LogoMark className="mt-0.5 h-7 w-7 shrink-0" />
        <div className="greet relative rounded-box rounded-tl-md border border-slate-200/80 bg-white px-4 py-3 text-ui text-ink-soft">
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
                "min-h-10 shrink-0 rounded-full border px-4 text-note font-semibold transition",
                t.id === topic.id ? "border-brand bg-brand text-white" : "border-slate-200/80 bg-white text-ink-soft hover:border-sky-300 hover:text-brand",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <ul
          key={topic.id}
          style={nth(1)}
          className={cn("mt-2 divide-y divide-slate-200/80 overflow-hidden rounded-box border border-slate-200/80 bg-white", picked ? "rise-fast" : "greet-next")}
        >
          {topic.questions.map((question) => (
            <li key={question}>
              <button
                type="button"
                onClick={() => onAsk(question)}
                className="group flex min-h-12 w-full items-center sm:min-h-14 justify-between gap-3 px-4 py-2.5 text-left text-ui font-medium text-ink transition-colors hover:bg-mist/50 hover:text-brand"
              >
                <span className="text-balance">{question}</span>
                <ChevronRight className="h-4.5 w-4.5 shrink-0 text-accent transition-transform group-hover:translate-x-0.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>

        {onPhoto && (
          <button
            type="button"
            onClick={onPhoto}
            style={nth(3)}
            className="greet-next mt-3 flex w-full items-center gap-3 rounded-box border border-sky-200 bg-mist/60 px-4 py-3 text-left transition hover:border-sky-300 hover:bg-mist"
          >
            <Camera className="h-6 w-6 shrink-0 text-brand" aria-hidden />
            <span>
              <span className="block text-ui font-semibold text-brand">Quét màu nước từ ảnh</span>
              <span className="block text-mini text-ink-soft">{PHOTO_PRIVACY}</span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
