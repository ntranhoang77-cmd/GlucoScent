"use client";

import dynamic from "next/dynamic";
import { ArrowUp, Camera, MessageSquarePlus, ShieldCheck, Square, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { LogoMark } from "@/components/layout/Logo";
import { ReloadNote, SafePart } from "@/components/ui/SafePart";
import type { AgentEvent } from "@/lib/agent";
import { PHOTO_RESULT_ACTIONS } from "@/lib/assistant";
import { onOpenPhotoReader } from "@/lib/assistantBus";
import type { ChatTurn } from "@/lib/chatInput";
import { sendPrefill } from "@/lib/orderPrefill";
import { COLOR_SCALE } from "@/lib/site";
import { cn } from "@/lib/cn";
import { BRIEF, patient } from "@/lib/patient";
import { scrollToElement } from "@/lib/scroll";
import { ChatBubble } from "./ChatBubble";
import { ChatStarter } from "./ChatStarter";
import { MAX_LEVEL, groupTurns, isAction, isSource, loadConversation, nextId, saveConversation, type ChatMessage } from "./chatStore";
import type { PhotoResult } from "./PhotoAnalyzer";
import { useSpeech } from "./useSpeech";

const PhotoAnalyzer = dynamic(() => patient(() => import("./PhotoAnalyzer"), BRIEF).then((m) => m.PhotoAnalyzer), { ssr: false });

type Mode = "unknown" | "ai" | "offline";
const STATUS: Record<Mode, string> = {
  unknown: "Sẵn sàng hỗ trợ 24/7",
  ai: "AI Agent đang trả lời",
  offline: "Trả lời có dẫn nguồn",
};

const uniqueBy = <T,>(items: T[], key: (item: T) => string) => items.filter((a, i) => items.findIndex((b) => key(b) === key(a)) === i);

type Props = {
  /** "panel": khung nổi, chiếm hết chiều cao của khung chứa. */
  variant?: "page" | "panel";
  onClose?: () => void;
  /** Câu hỏi bấm từ nơi khác trên trang: gửi ngay khi khung chat sẵn sàng. */
  question?: { id: number; text: string } | null;
};

export function AIChat({ variant = "page", onClose, question }: Props) {
  const panel = variant === "panel";
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<Mode>("unknown");
  const [restored, setRestored] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const { canSpeak, speaking, toggle: speak, stop: stopSpeaking } = useSpeech();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const historyRef = useRef(messages);
  historyRef.current = messages;

  // Khôi phục hội thoại sau khi tải lại trang (chỉ chạy trên trình duyệt, tránh lệch hydration).
  useEffect(() => {
    const saved = loadConversation();
    if (saved) setMessages(saved);
    setRestored(true);
  }, []);

  // Lưu khi có câu hỏi mới và khi trả lời xong, không lưu theo từng chữ.
  const count = messages.length;
  useEffect(() => {
    if (restored) saveConversation(historyRef.current);
  }, [count, busy, restored]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Câu hỏi mới được đưa lên đầu khung, để người dùng đọc câu trả lời từ đầu thay vì bị kéo xuống cuối.
  const turns = groupTurns(messages);
  const turnId = turns.at(-1)?.[0].id;
  const seenTurn = useRef<string | undefined>(undefined);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const turn = turnId ? list.querySelector<HTMLElement>(`[data-turn="${turnId}"]`) : null;
    const first = seenTurn.current === undefined;
    seenTurn.current = turnId;
    list.scrollTo({ top: turn ? turn.offsetTop - 16 : 0, behavior: first ? "auto" : "smooth" });
  }, [turnId]);

  const update = useCallback((id: string, patch: (m: ChatMessage) => Partial<ChatMessage>) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch(m) } : m)));
  }, []);

  /** Áp dụng một sự kiện của agent vào câu trả lời đang soạn. */
  const apply = useCallback(
    (id: string, event: AgentEvent) => {
      switch (event.type) {
        case "mode":
          return setMode(event.mode);
        case "text":
          return update(id, (m) => ({ content: m.content + event.text }));
        case "step":
          return update(id, (m) => ({ steps: [...new Set([...(m.steps ?? []), event.label])].slice(0, 4) }));
        case "actions":
          return update(id, (m) => ({ actions: uniqueBy([...(m.actions ?? []), ...event.actions.filter(isAction)], (a) => a.label).slice(0, 3) }));
        case "sources":
          return update(id, (m) => ({ sources: uniqueBy([...(m.sources ?? []), ...event.sources.filter(isSource)], (s) => s.href).slice(0, 4) }));
        case "suggest":
          return update(id, (m) => ({ next: [...new Set([...(m.next ?? []), ...event.questions])].slice(0, 3) }));
        case "prefill":
          return sendPrefill(event.order);
      }
    },
    [update],
  );

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || abortRef.current) return;

      const userMsg: ChatMessage = { id: nextId(), role: "user", content };
      const answerId = nextId();
      const history: ChatTurn[] = [...historyRef.current, userMsg]
        // Kết quả đọc màu từ ảnh chỉ nằm trên máy của bạn, không gửi kèm câu hỏi.
        .filter((m) => m.content && !m.local)
        .map(({ role, content }) => ({ role, content }));

      const controller = new AbortController();
      abortRef.current = controller;
      stopSpeaking();
      setMessages((prev) => [...prev, userMsg, { id: answerId, role: "assistant", content: "" }]);
      setInput("");
      setBusy(true);
      let received = false;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value;
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line) continue;
            const event = JSON.parse(line) as AgentEvent;
            received ||= event.type === "text";
            apply(answerId, event);
          }
        }
        if (!received) throw new Error("Không có nội dung");
      } catch {
        if (controller.signal.aborted) {
          if (!received) apply(answerId, { type: "text", text: "(Đã dừng.)" });
        } else if (!received) {
          update(answerId, () => ({ content: "", steps: undefined, actions: undefined, sources: undefined, next: undefined }));
          for (const event of await answerHere(history)) apply(answerId, event);
        }
      } finally {
        abortRef.current = null;
        setBusy(false);
      }
    },
    [apply, stopSpeaking, update],
  );

  const ask = useCallback((text: string) => void send(text), [send]);

  const askedId = useRef<number | null>(null);
  useEffect(() => {
    if (!restored || !question || askedId.current === question.id) return;
    askedId.current = question.id;
    ask(question.text);
  }, [restored, question, ask]);

  // Ô "Quét màu nước từ ảnh" nằm cạnh khung trò chuyện ở trang hỏi đáp.
  useEffect(() => (panel ? undefined : onOpenPhotoReader(() => setPhotoOpen(true))), [panel]);

  // Máy tính: mở khung là gõ được ngay. Điện thoại thì không, để bàn phím không che mất nội dung.
  useEffect(() => {
    if (panel && window.matchMedia("(hover: hover) and (pointer: fine)").matches) inputRef.current?.focus();
  }, [panel]);

  const photoAdded = useRef(false);
  /** Đóng hộp đọc ảnh. Vừa có kết quả mà khung trò chuyện đang khuất thì cuộn tới đó. */
  function closePhoto() {
    setPhotoOpen(false);
    const root = rootRef.current;
    if (photoAdded.current && root && !panel) {
      const { top } = root.getBoundingClientRect();
      if (top < 72 || top > window.innerHeight / 2) scrollToElement(root);
    }
    photoAdded.current = false;
  }

  async function addPhotoResult({ test, situations }: PhotoResult) {
    photoAdded.current = true;
    const [{ describeTest }, { SITUATIONS }] = await Promise.all([import("@/lib/colorAnalysis"), import("@/lib/medical")]);
    const labels = SITUATIONS.filter((x) => situations.includes(x.id)).map((x) => x.label.toLowerCase());
    setMessages((prev) => [
      ...prev,
      { id: nextId(), role: "user", content: test.shots > 1 ? `Quét màu nước từ ${test.shots} ảnh` : "Quét màu nước từ ảnh", local: true },
      {
        id: nextId(),
        role: "assistant",
        content: describeTest(test, situations),
        local: true,
        reading: { level: test.level, position: Math.round(test.position * 100) / 100, color: test.color },
        actions: PHOTO_RESULT_ACTIONS,
        ask: `Mình vừa quét màu nước từ ảnh: mức ${test.level}/${MAX_LEVEL} (${COLOR_SCALE[test.level].name.toLowerCase()}).${labels.length ? ` Tình huống: ${labels.join(", ")}.` : ""} Mình nên làm gì tiếp theo?`,
      },
    ]);
  }

  function startNewConversation() {
    abortRef.current?.abort();
    stopSpeaking();
    setMessages([]);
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

  return (
    <div ref={rootRef} className={cn("relative flex flex-col overflow-hidden bg-white", panel ? "h-full" : "rounded-stage border border-slate-200/80 shadow-sm")}>
      {/* Đầu khung là mặt hộp sản phẩm: xanh đêm, logo phát sáng */}
      <div className="night flex items-center justify-between gap-2 px-4 py-3.5 sm:gap-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative shrink-0">
            <LogoMark className="h-11 w-11 shadow-[0_0_0_1px_rgb(111_227_255/0.45)]" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-night bg-emerald-400" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-body font-semibold text-white sm:text-item">Trợ lý GlucoScent</p>
            <p className="truncate text-note text-night-ink">{busy ? "Đang trả lời…" : STATUS[mode]}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {turns.length > 0 && (
            <button
              type="button"
              onClick={startNewConversation}
              className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-3.5 text-mini font-semibold text-white transition hover:bg-white/20"
            >
              <MessageSquarePlus className="h-3.5 w-3.5 max-sm:hidden" aria-hidden />
              Hỏi mới
            </button>
          )}
          {onClose && (
            <button type="button" onClick={onClose} aria-label="Đóng trợ lý" className="flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/15">
              <X className="h-5 w-5" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <div
        ref={listRef}
        role="log"
        aria-label="Cuộc trò chuyện"
        aria-live="polite"
        aria-busy={busy}
        className={cn("text-wrap relative overflow-y-auto overscroll-contain bg-surface/60 px-3.5 py-4 sm:px-5", panel ? "min-h-0 flex-1" : "h-[460px] sm:h-[500px] lg:h-[529px]")}
      >
        {turns.length === 0 && <ChatStarter onAsk={ask} onPhoto={panel ? () => setPhotoOpen(true) : undefined} />}
        {turns.map((turn, i) => (
          <div key={turn[0].id} data-turn={turn[0].id} className={cn("space-y-3 pb-5", i === turns.length - 1 && "min-h-full")}>
            {turn.map((m, k) => (
              <ChatBubble
                key={m.id}
                message={m}
                latest={i === turns.length - 1 && k === turn.length - 1}
                busy={busy}
                onAsk={ask}
                onSpeak={canSpeak ? speak : null}
                speaking={speaking === m.id}
              />
            ))}
          </div>
        ))}
      </div>

      <div className={cn("border-t border-slate-200/80 bg-white px-3.5 pt-3 sm:px-5", panel ? "pb-[max(0.75rem,env(safe-area-inset-bottom))]" : "pb-4")}>
        <form
          onSubmit={onSubmit}
          className="flex items-end gap-1 rounded-box border border-slate-200/80 bg-surface p-1.5 transition focus-within:border-sky-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-sky-100"
        >
          <button
            type="button"
            disabled={busy}
            onClick={() => setPhotoOpen(true)}
            aria-label="Quét màu nước từ ảnh"
            title="Quét màu nước từ ảnh"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-inner text-ink-soft transition hover:bg-mist hover:text-brand disabled:opacity-50"
          >
            <Camera className="h-5 w-5" aria-hidden />
          </button>
          <textarea
            ref={inputRef}
            aria-label="Nhập câu hỏi cho trợ lý GlucoScent"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            maxLength={1000}
            enterKeyHint="send"
            placeholder="Hỏi về tiểu đường, chỉ số…"
            className="chat-input max-h-32 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-1.5 py-2.5 text-base text-ink outline-none [field-sizing:content] placeholder:text-slate-500"
          />
          {busy ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-inner bg-slate-200 text-ink transition hover:bg-slate-300"
              aria-label="Dừng trả lời"
            >
              <Square className="h-4 w-4" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="btn btn-main h-11 w-11 shrink-0 rounded-inner"
              aria-label="Gửi câu hỏi"
            >
              <ArrowUp className="h-5 w-5" aria-hidden />
            </button>
          )}
        </form>
        <p className="mt-2.5 flex items-start gap-1.5 text-mini text-slate-500">
          <ShieldCheck className="mt-px h-4 w-4 shrink-0 text-accent" aria-hidden />
          Thông tin tham khảo, không thay thế xét nghiệm hay chẩn đoán của bác sĩ.
        </p>
      </div>

      {photoOpen && (
        <SafePart
          fallback={
            <ReloadNote onClose={closePhoto} className="absolute inset-0 z-20">
              Chưa mở được phần quét ảnh vì mạng không ổn định. Kiểm tra kết nối rồi tải lại trang nhé, cuộc trò chuyện vẫn được giữ.
            </ReloadNote>
          }
        >
          <PhotoAnalyzer onClose={closePhoto} onResult={(result) => void addPhotoResult(result)} />
        </SafePart>
      )}
    </div>
  );
}

/** Không gọi được máy chủ: trả lời ngay trên trình duyệt bằng cùng bộ công cụ (chỉ tải khi cần). */
async function answerHere(history: ChatTurn[]): Promise<AgentEvent[]> {
  try {
    const { planOffline } = await import("@/lib/agent");
    return [{ type: "mode", mode: "offline" }, ...planOffline(history)];
  } catch {
    return [{ type: "text", text: "Mạng đang chập chờn nên mình chưa trả lời được. Bạn kiểm tra kết nối rồi gửi lại giúp mình nhé." }];
  }
}
