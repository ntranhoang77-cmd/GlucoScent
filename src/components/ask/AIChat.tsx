"use client";

import { ArrowUp, Bot, ShieldCheck, Square } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { LogoMark } from "@/components/layout/Logo";
import { GREETING, answerOffline } from "@/lib/knowledge";
import { RichText } from "@/lib/RichText";
import { cn } from "@/lib/cn";

type ChatMessage = { id: string; role: "user" | "assistant"; content: string };
type Mode = "unknown" | "claude" | "offline";

const SUGGESTIONS = [
  "GlucoScent dùng như thế nào?",
  "Nước chuyển xanh thì nên làm gì?",
  "Một viên dùng được bao lâu?",
  "Có thay thế xét nghiệm máu không?",
  "Vì sao cần tránh Vitamin C liều cao?",
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let idCounter = 0;
const nextId = () => `m${Date.now().toString(36)}${(idCounter++).toString(36)}`;

export function AIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: "greeting", role: "assistant", content: GREETING }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<Mode>("unknown");
  const listRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const append = (id: string, chunk: string) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content: m.content + chunk } : m)));

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;

    const userMsg: ChatMessage = { id: nextId(), role: "user", content: question };
    const assistantId = nextId();
    const history = [...messages, userMsg]
      .filter((m) => m.id !== "greeting")
      .map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, userMsg, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let received = false;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      setMode(res.headers.get("X-GlucoScent-Mode") === "claude" ? "claude" : "offline");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        if (chunk) {
          received = true;
          append(assistantId, chunk);
        }
      }
    } catch {
      if (controller.signal.aborted) {
        if (!received) append(assistantId, "(Đã dừng.)");
      } else if (!received) {
        // Không có máy chủ (ví dụ bản xem trước tĩnh) → trả lời từ kho kiến thức ngay trên trình duyệt.
        setMode("offline");
        const answer = answerOffline(question);
        for (let i = 0; i < answer.length; i += 4) {
          append(assistantId, answer.slice(i, i + 4));
          await sleep(10);
        }
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(input);
    }
  };

  const status =
    mode === "claude" ? "Trả lời bởi Claude AI" : mode === "offline" ? "Chế độ trả lời nhanh" : "Sẵn sàng hỗ trợ 24/7";

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="relative">
            <LogoMark className="h-10 w-10" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
          </span>
          <div>
            <p className="text-[15px] font-bold text-ink">Trợ lý GlucoScent AI</p>
            <p className="text-xs text-ink-soft">{status}</p>
          </div>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-medium text-ink-soft sm:inline-flex">
          <Bot className="h-3.5 w-3.5 text-accent" aria-hidden />
          Thông tin sản phẩm
        </span>
      </div>

      <div
        ref={listRef}
        className="h-[420px] space-y-4 overflow-y-auto overscroll-contain bg-surface/60 px-4 py-5 sm:h-[460px] sm:px-5"
        aria-live="polite"
        aria-busy={busy}
      >
        {messages.map((m) => (
          <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start gap-2.5")}>
            {m.role === "assistant" && <LogoMark className="mt-0.5 h-7 w-7 shrink-0" />}
            <div
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
                m.role === "user"
                  ? "rounded-br-md bg-brand text-white"
                  : "rounded-tl-md border border-slate-200/80 bg-white text-ink-soft shadow-sm",
              )}
            >
              {m.role === "assistant" && !m.content ? (
                <span className="flex items-center gap-1 py-1" aria-label="Đang soạn câu trả lời">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="typing-dot h-2 w-2 rounded-full bg-sky-400" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </span>
              ) : m.role === "assistant" ? (
                <RichText text={m.content} />
              ) : (
                <p className="whitespace-pre-wrap">{m.content}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-200/80 bg-white px-4 pb-4 pt-3 sm:px-5">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-3">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              disabled={busy}
              onClick={() => void send(s)}
              className="shrink-0 rounded-full border border-slate-200/80 bg-white px-3.5 py-2 text-[13px] font-medium text-ink-soft transition hover:border-sky-300 hover:text-brand disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
        <form onSubmit={onSubmit} className="flex items-end gap-2 rounded-2xl border border-slate-200/80 bg-surface p-1.5 focus-within:border-sky-300 focus-within:ring-4 focus-within:ring-sky-100">
          <label htmlFor="chat-input" className="sr-only">
            Nhập câu hỏi cho trợ lý GlucoScent
          </label>
          <textarea
            id="chat-input"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            maxLength={1000}
            placeholder="Nhập câu hỏi về GlucoScent…"
            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-base text-ink outline-none placeholder:text-slate-400"
          />
          {busy ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-ink transition hover:bg-slate-300"
              aria-label="Dừng trả lời"
            >
              <Square className="h-4 w-4" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white transition hover:bg-brand-deep disabled:bg-slate-300"
              aria-label="Gửi câu hỏi"
            >
              <ArrowUp className="h-5 w-5" aria-hidden />
            </button>
          )}
        </form>
        <p className="mt-2.5 flex items-center gap-1.5 text-[11px] leading-snug text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
          Trợ lý AI chỉ cung cấp thông tin sản phẩm, không đưa ra chẩn đoán y khoa.
        </p>
      </div>
    </div>
  );
}
