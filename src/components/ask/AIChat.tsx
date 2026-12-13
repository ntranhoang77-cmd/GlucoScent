"use client";

import Link from "next/link";
import { ArrowUp, ArrowUpRight, Bot, Camera, MessageSquarePlus, ShieldCheck, Square } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { LogoMark } from "@/components/layout/Logo";
import { PhotoAnalyzer } from "@/components/ask/PhotoAnalyzer";
import { ScaleStrip } from "@/components/ask/ScaleStrip";
import { MAX_LEVEL, describeReading, rgbToCss, type ColorReading, type RGB } from "@/lib/colorAnalysis";
import { GREETING, PHOTO_RESULT_ACTIONS, answerOffline, suggestedActions, type KnowledgeAction } from "@/lib/knowledge";
import { RichText } from "@/lib/RichText";
import { cn } from "@/lib/cn";

/** Kết quả đọc màu từ ảnh gắn với câu trả lời (chỉ mức màu và màu đại diện — không giữ ảnh). */
type PhotoReading = { level: number; position: number; color: RGB };
type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: KnowledgeAction[];
  /** Tin nhắn tạo ngay trên máy (đọc màu từ ảnh) — không gửi tới máy chủ AI. */
  local?: boolean;
  reading?: PhotoReading;
};
type Mode = "unknown" | "claude" | "offline";

const SUGGESTIONS = [
  "GlucoScent dùng như thế nào?",
  "Nước chuyển xanh thì nên làm gì?",
  "Một viên dùng được bao lâu?",
  "Có thay thế xét nghiệm máu không?",
  "Vì sao cần tránh Vitamin C liều cao?",
];

/** Hội thoại được giữ trong phiên trình duyệt (đóng tab là xóa), không gửi đi đâu khác. */
const STORAGE_KEY = "glucoscent:chat:v1";
const MAX_STORED = 40;
const GREETING_MESSAGE: ChatMessage = { id: "greeting", role: "assistant", content: GREETING };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let idCounter = 0;
const nextId = () => `m${Date.now().toString(36)}${(idCounter++).toString(36)}`;

function isAction(value: unknown): value is KnowledgeAction {
  if (!value || typeof value !== "object") return false;
  const { href, label } = value as Record<string, unknown>;
  return typeof href === "string" && href.startsWith("/") && typeof label === "string";
}

const isByte = (v: unknown) => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 255;

function isReading(value: unknown): value is PhotoReading {
  if (!value || typeof value !== "object") return false;
  const { level, position, color } = value as Record<string, unknown>;
  return (
    Number.isInteger(level) &&
    (level as number) >= 0 &&
    (level as number) <= MAX_LEVEL &&
    typeof position === "number" &&
    position >= 0 &&
    position <= MAX_LEVEL &&
    Array.isArray(color) &&
    color.length === 3 &&
    color.every(isByte)
  );
}

function loadConversation(): ChatMessage[] | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return null;
    const messages: ChatMessage[] = [];
    for (const item of data) {
      if (!item || typeof item !== "object") continue;
      const { id, role, content, actions, local, reading } = item as Record<string, unknown>;
      if (typeof id !== "string" || (role !== "user" && role !== "assistant") || typeof content !== "string" || !content) continue;
      messages.push({
        id,
        role,
        content,
        actions: Array.isArray(actions) ? actions.filter(isAction).slice(0, 3) : undefined,
        local: local === true || undefined,
        reading: isReading(reading) ? reading : undefined,
      });
    }
    return messages.some((m) => m.role === "user") ? messages : null;
  } catch {
    return null;
  }
}

function saveConversation(messages: ChatMessage[]) {
  try {
    const finished = messages.filter((m) => m.content);
    if (!finished.some((m) => m.role === "user")) window.sessionStorage.removeItem(STORAGE_KEY);
    else window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(finished.slice(-MAX_STORED)));
  } catch {
    // Trình duyệt chặn lưu trữ (chế độ riêng tư…) — bỏ qua.
  }
}

export function AIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING_MESSAGE]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<Mode>("unknown");
  const [restored, setRestored] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Khôi phục hội thoại sau khi tải lại trang (chỉ chạy trên trình duyệt, tránh lệch hydration).
  useEffect(() => {
    const saved = loadConversation();
    if (saved) setMessages(saved);
    setRestored(true);
  }, []);

  useEffect(() => {
    if (restored && !busy) saveConversation(messages);
  }, [messages, busy, restored]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const update = (id: string, patch: (m: ChatMessage) => Partial<ChatMessage>) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch(m) } : m)));
  const append = (id: string, chunk: string) => update(id, (m) => ({ content: m.content + chunk }));

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;

    const userMsg: ChatMessage = { id: nextId(), role: "user", content: question };
    const assistantId = nextId();
    const history = [...messages, userMsg]
      // Kết quả đọc màu từ ảnh chỉ nằm trên máy của bạn, không gửi kèm câu hỏi.
      .filter((m) => m.id !== "greeting" && m.content && !m.local)
      .map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, userMsg, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let received = false;
    let answeredBy: Mode = "unknown";

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      answeredBy = res.headers.get("X-GlucoScent-Mode") === "claude" ? "claude" : "offline";
      setMode(answeredBy);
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
        answeredBy = "offline";
        setMode("offline");
        const answer = answerOffline(question);
        for (let i = 0; i < answer.length; i += 4) {
          append(assistantId, answer.slice(i, i + 4));
          await sleep(10);
        }
        received = true;
      }
    } finally {
      // Gợi ý hành động chỉ hiện khi câu trả lời đã hoàn tất.
      if (received && !controller.signal.aborted) {
        const actions = suggestedActions(question, answeredBy !== "claude");
        if (actions.length) update(assistantId, () => ({ actions }));
      }
      setBusy(false);
      abortRef.current = null;
    }
  }

  function addPhotoResult(reading: ColorReading) {
    setMessages((prev) => [
      ...prev,
      { id: nextId(), role: "user", content: "Đọc màu nước từ ảnh", local: true },
      {
        id: nextId(),
        role: "assistant",
        content: describeReading(reading),
        local: true,
        reading: { level: reading.level, position: Math.round(reading.position * 100) / 100, color: reading.corrected },
        actions: PHOTO_RESULT_ACTIONS,
      },
    ]);
  }

  function startNewConversation() {
    abortRef.current?.abort();
    setMessages([GREETING_MESSAGE]);
    setInput("");
    inputRef.current?.focus();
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

  const hasConversation = messages.some((m) => m.role === "user");
  const status =
    mode === "claude" ? "Trả lời bởi Claude AI" : mode === "offline" ? "Chế độ trả lời nhanh" : "Sẵn sàng hỗ trợ 24/7";

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative shrink-0">
            <LogoMark className="h-10 w-10" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
          </span>
          <div className="min-w-0">
            <p className="text-[15px] font-bold text-ink">Trợ lý GlucoScent AI</p>
            <p className="text-xs text-ink-soft">{status}</p>
          </div>
        </div>
        {hasConversation ? (
          <button
            type="button"
            onClick={startNewConversation}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-sky-300 hover:text-brand"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden sm:inline">Cuộc trò chuyện mới</span>
            <span className="sm:hidden">Hỏi mới</span>
          </button>
        ) : (
          <span className="hidden items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-medium text-ink-soft sm:inline-flex">
            <Bot className="h-3.5 w-3.5 text-accent" aria-hidden />
            Thông tin sản phẩm
          </span>
        )}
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
            <div className={cn("max-w-[85%]", m.role === "assistant" && "min-w-0")}>
              <div
                className={cn(
                  "rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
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
                  <>
                    {m.reading && (
                      <div className="mb-3 flex items-center gap-3 rounded-xl border border-slate-200/80 bg-surface p-2.5">
                        <span
                          aria-hidden
                          className="h-10 w-10 shrink-0 rounded-lg shadow-inner ring-1 ring-slate-300/70"
                          style={{ backgroundColor: rgbToCss(m.reading.color) }}
                        />
                        <ScaleStrip position={m.reading.position} className="min-w-0 flex-1" />
                      </div>
                    )}
                    <RichText text={m.content} />
                  </>
                ) : (
                  <p className="whitespace-pre-wrap">
                    {m.local && <Camera className="mr-1.5 inline h-4 w-4 align-[-2px]" aria-hidden />}
                    {m.content}
                  </p>
                )}
              </div>
              {m.actions && m.actions.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {m.actions.map((action) => (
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
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-200/80 bg-white px-4 pb-4 pt-3 sm:px-5">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => setPhotoOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-sky-200 bg-mist px-3.5 py-2 text-[13px] font-semibold text-brand transition hover:border-sky-300 disabled:opacity-50"
          >
            <Camera className="h-4 w-4" aria-hidden />
            Đọc màu từ ảnh
          </button>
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
        <form onSubmit={onSubmit} className="flex items-end gap-1.5 rounded-2xl border border-slate-200/80 bg-surface p-1.5 focus-within:border-sky-300 focus-within:ring-4 focus-within:ring-sky-100">
          <button
            type="button"
            disabled={busy}
            onClick={() => setPhotoOpen(true)}
            aria-label="Đọc màu nước từ ảnh"
            title="Đọc màu nước từ ảnh"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink-soft transition hover:bg-white hover:text-brand disabled:opacity-50"
          >
            <Camera className="h-5 w-5" aria-hidden />
          </button>
          <label htmlFor="chat-input" className="sr-only">
            Nhập câu hỏi cho trợ lý GlucoScent
          </label>
          <textarea
            ref={inputRef}
            id="chat-input"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            maxLength={1000}
            placeholder="Nhập câu hỏi của bạn…"
            className="max-h-32 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-1.5 py-2.5 text-base text-ink outline-none placeholder:text-slate-500"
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

      {photoOpen && <PhotoAnalyzer onClose={() => setPhotoOpen(false)} onResult={addPhotoResult} />}
    </div>
  );
}
