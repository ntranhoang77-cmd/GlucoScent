"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpenCheck, Camera, Check, Copy, CornerDownRight, Sparkles, Square, Volume2 } from "lucide-react";
import { memo, useEffect, useState } from "react";
import { LogoMark } from "@/components/layout/Logo";
import { RichText } from "@/lib/RichText";
import type { ChatMessage } from "./chatStore";
import { ScaleStrip } from "./ScaleStrip";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text.replace(/\*\*/g, ""));
      setCopied(true);
    } catch {
      // Trình duyệt không cho sao chép: bỏ qua.
    }
  };
  return (
    <button type="button" onClick={() => void copy()} className="chat-tool" aria-label={copied ? "Đã sao chép" : "Sao chép câu trả lời"}>
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      <span aria-hidden>{copied ? "Đã chép" : "Sao chép"}</span>
    </button>
  );
}

type Props = {
  message: ChatMessage;
  /** Câu trả lời mới nhất: hiện thêm câu hỏi gợi ý. */
  latest: boolean;
  busy: boolean;
  onAsk: (question: string) => void;
  /** null: máy không có giọng đọc tiếng Việt. */
  onSpeak: ((id: string, text: string) => void) | null;
  speaking: boolean;
};

export const ChatBubble = memo(function ChatBubble({ message: m, latest, busy, onAsk, onSpeak, speaking }: Props) {
  if (m.role === "user") {
    return (
      <div className="rise-fast flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-brand px-4 py-3 text-[15px] leading-relaxed text-white [overflow-wrap:anywhere]">
          {m.local && <Camera className="mr-1.5 inline h-4 w-4 align-[-2px]" aria-hidden />}
          {m.content}
        </p>
      </div>
    );
  }

  const writing = latest && busy;
  return (
    <div className="rise-fast flex gap-2.5">
      <LogoMark className="mt-0.5 h-7 w-7 shrink-0" />
      <div className="min-w-0 max-w-[88%] flex-1">
        <div className="w-fit max-w-full rounded-2xl rounded-tl-md border border-slate-200/80 bg-white px-4 py-3 text-[15px] leading-relaxed text-ink-soft shadow-sm [overflow-wrap:anywhere]">
          {m.steps && (
            <ul className="mb-2 flex flex-wrap gap-1.5">
              {m.steps.map((step) => (
                <li key={step} className="inline-flex items-center gap-1 rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-brand">
                  <Check className="h-3.5 w-3.5" aria-hidden />
                  {step}
                </li>
              ))}
            </ul>
          )}
          {m.reading && (
            <div className="mb-3 flex items-center gap-3 rounded-xl border border-slate-200/80 bg-surface p-2.5">
              <span
                aria-hidden
                className="h-10 w-10 shrink-0 rounded-lg shadow-inner ring-1 ring-slate-300/70"
                style={{ backgroundColor: `rgb(${m.reading.color.join(" ")})` }}
              />
              <ScaleStrip position={m.reading.position} className="min-w-0 flex-1" />
            </div>
          )}
          {m.content ? (
            <RichText text={m.content} />
          ) : (
            <span className="flex items-center gap-1 py-1" role="status" aria-label="Đang soạn câu trả lời">
              {[0, 1, 2].map((i) => (
                <span key={i} className="typing-dot h-2 w-2 rounded-full bg-sky-400" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </span>
          )}
          {m.sources && (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-[13px]">
              <span className="inline-flex items-center gap-1 font-medium text-ink-soft">
                <BookOpenCheck className="h-3.5 w-3.5 text-accent" aria-hidden />
                Nguồn:
              </span>
              {m.sources.map((s) => (
                <a
                  key={s.href}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-accent-ink underline decoration-sky-200 underline-offset-2 hover:decoration-sky-500"
                >
                  {s.label}
                  <span className="sr-only"> (mở trang mới)</span>
                </a>
              ))}
            </div>
          )}
        </div>

        {!writing && (
          <div className="mt-1 flex gap-1">
            <CopyButton text={m.content} />
            {onSpeak && (
              <button type="button" onClick={() => onSpeak(m.id, m.content)} className="chat-tool" aria-pressed={speaking}>
                {speaking ? <Square className="h-3.5 w-3.5" aria-hidden /> : <Volume2 className="h-3.5 w-3.5" aria-hidden />}
                {speaking ? "Dừng đọc" : "Nghe"}
              </button>
            )}
          </div>
        )}

        {!writing && (m.ask || m.actions) && (
          <div className="mt-1.5 flex flex-wrap gap-2">
            {m.ask && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onAsk(m.ask ?? "")}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-brand-deep disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                Hỏi Trợ lý về kết quả này
              </button>
            )}
            {m.actions?.map((action) => (
              <Link
                key={action.href + action.label}
                href={action.href}
                className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-white px-3 py-1.5 text-[13px] font-semibold text-brand shadow-sm transition hover:border-sky-300 hover:bg-mist"
              >
                {action.label}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ))}
          </div>
        )}

        {latest && !busy && m.next && (
          <div className="rise-fast mt-3">
            <p className="text-xs font-semibold text-ink-soft">Hỏi tiếp</p>
            <ul className="mt-1.5 space-y-1.5">
              {m.next.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => onAsk(question)}
                    className="flex w-full items-start gap-2 rounded-xl border border-slate-200/80 bg-white/70 px-3 py-2 text-left text-[14px] font-medium text-ink transition hover:border-sky-300 hover:bg-white hover:text-brand"
                  >
                    <CornerDownRight className="mt-[3px] h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
                    {question}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
});
