"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { MessageCircleQuestion } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { onOpenAssistant } from "@/lib/assistantBus";

const loadChat = () => import("@/components/ask/AIChat");
const AIChat = dynamic(() => loadChat().then((m) => m.AIChat), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center gap-1.5 bg-white" role="status" aria-label="Đang mở trợ lý">
      {[0, 1, 2].map((i) => (
        <span key={i} className="typing-dot h-2 w-2 rounded-full bg-sky-400" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
  ),
});

const CHAT_PAGE = "/hoi-dap-dang-ky";
const TOP_ZONE = 160;
const isPhone = () => window.matchMedia("(max-width: 639px)").matches;

/** Nút trợ lý nổi ở mọi trang (trừ trang hỏi đáp đã có sẵn khung chat). Khung chat chỉ tải khi mở lần đầu. */
export function AssistantLauncher() {
  const hidden = usePathname() === CHAT_PAGE;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const [question, setQuestion] = useState<{ id: number; text: string } | null>(null);
  const [atTop, setAtTop] = useState(true);

  const show = useCallback((text?: string) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    setUsed(true);
    setOpen(true);
    if (text) setQuestion({ id: Date.now(), text });
    if (dialog.open) return;
    // Điện thoại: chiếm cả màn hình và khóa trang phía sau. Máy tính: khung nhỏ, vẫn cuộn đọc trang được.
    if (isPhone()) dialog.showModal();
    else dialog.show();
  }, []);

  const close = useCallback(() => dialogRef.current?.close(), []);

  useEffect(() => (hidden ? undefined : onOpenAssistant(show)), [hidden, show]);

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < TOP_ZONE);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog:modal")) close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (hidden) return null;

  // Bấm vào một đường dẫn trong khung: trên điện thoại thì đóng lại để thấy trang vừa mở.
  const onLink = (e: MouseEvent) => {
    if (isPhone() && e.target instanceof Element && e.target.closest('a[href^="/"]')) close();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => show()}
        onPointerEnter={() => void loadChat()}
        onFocus={() => void loadChat()}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-open={open}
        data-top={atTop}
        className="assistant-button"
      >
        <MessageCircleQuestion className="h-6 w-6 shrink-0" aria-hidden />
        <span className="max-sm:sr-only">Hỏi trợ lý</span>
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Trợ lý GlucoScent"
        className="assistant-panel"
        onClick={onLink}
        onClose={(e) => {
          if (e.target !== e.currentTarget) return;
          window.speechSynthesis?.cancel();
          setOpen(false);
        }}
      >
        {used && <AIChat variant="panel" onClose={close} question={question} />}
      </dialog>
    </>
  );
}
