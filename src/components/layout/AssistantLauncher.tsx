"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { MessageCircleQuestion } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { ReloadNote, SafePart } from "@/components/ui/SafePart";
import { onOpenAssistant } from "@/lib/assistantBus";
import { BRIEF, patient } from "@/lib/patient";
import { syncScrollLock } from "@/lib/scrollLock";

const loadChat = () => import("@/components/ask/AIChat");
/** Tải trước khi người dùng sắp bấm; rớt mạng thì thôi, lúc mở thật sẽ thử lại. */
const warmUp = () => void loadChat().catch(() => undefined);
const AIChat = dynamic(() => patient(loadChat, BRIEF).then((m) => m.AIChat), {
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

const CONTROLS = "a, button, input, textarea, select, [role=slider], [role=tab]";
const LIFTS = [0, 64, 128];

/** Thời gian khung chat thu về nút, khớp với panel-close trong globals.css. */
const CLOSE_MS = 320;

/** Hình của nút trợ lý tính theo khung chat, để khung nở ra từ đúng chỗ nút đang đứng và thu về đó. */
function outline(button: HTMLElement, panel: HTMLElement) {
  const b = button.getBoundingClientRect();
  const p = panel.getBoundingClientRect();
  // Lấy cỡ gốc của nút: lúc này nút có thể đang thu nhỏ dở.
  const [x, y] = [b.left + b.width / 2, b.top + b.height / 2];
  const [w, h] = [button.offsetWidth / 2, button.offsetHeight / 2];
  const edges = [y - h - p.top, p.right - x - w, p.bottom - y - h, x - w - p.left];
  return `inset(${edges.map((n) => `${n.toFixed(1)}px`).join(" ")} round ${h}px)`;
}

/** Nút nổi cần nhích lên bao nhiêu px để không che nút bấm, đường dẫn nằm bên dưới. */
function liftFor(button: HTMLElement) {
  // Tính từ vị trí gốc trong CSS, không tính các chuyển động đang chạy.
  const { right, bottom } = getComputedStyle(button);
  const { clientWidth, clientHeight } = document.documentElement;
  const [width, height] = [button.offsetWidth, button.offsetHeight];
  const left = clientWidth - parseFloat(right) - width;
  const free = (lift: number) => {
    const top = clientHeight - parseFloat(bottom) - height - lift;
    return [left + 4, left + width / 2, left + width - 4].every((x) =>
      [top + 4, top + height / 2, top + height - 4].every((y) => !document.elementsFromPoint(x, y).some((el) => el !== button && !button.contains(el) && el.closest(CONTROLS))),
    );
  };
  return LIFTS.find(free) ?? 0;
}

/** Nút trợ lý nổi ở mọi trang (trừ trang hỏi đáp đã có sẵn khung chat). Khung chat chỉ tải khi mở lần đầu. */
export function AssistantLauncher() {
  const hidden = usePathname() === CHAT_PAGE;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const [question, setQuestion] = useState<{ id: number; text: string } | null>(null);
  const [atTop, setAtTop] = useState(true);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closing = useRef<number>(undefined);

  const show = useCallback((text?: string) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    setUsed(true);
    setOpen(true);
    if (text) setQuestion({ id: Date.now(), text });
    window.clearTimeout(closing.current);
    delete dialog.dataset.closing;
    if (dialog.open) return;
    // Mở khung để đo trước, rồi mới cho hoạt ảnh chạy.
    dialog.style.animation = "none";
    // Điện thoại: chiếm cả màn hình và khóa trang phía sau. Máy tính: khung nhỏ, vẫn cuộn đọc trang được.
    if (isPhone()) dialog.showModal();
    else dialog.show();
    syncScrollLock();
    if (buttonRef.current) dialog.style.setProperty("--button", outline(buttonRef.current, dialog));
    dialog.style.animation = "";
  }, []);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open || "closing" in dialog.dataset) return;
    setOpen(false);
    if (buttonRef.current) dialog.style.setProperty("--button", outline(buttonRef.current, dialog));
    dialog.dataset.closing = "";
    // Chờ khung thu về nút rồi mới đóng hẳn (bật "giảm chuyển động" thì đóng ngay).
    const wait = dialog.getAnimations().length ? CLOSE_MS : 0;
    closing.current = window.setTimeout(() => {
      delete dialog.dataset.closing;
      dialog.close();
      // Lời chào chỉ gõ ở lần mở đầu; mở lại thì hiện sẵn, không bắt chờ (motion.css).
      dialog.dataset.greeted = "";
    }, wait);
  }, []);

  useEffect(() => (hidden ? undefined : onOpenAssistant(show)), [hidden, show]);

  // Sang trang hỏi đáp thì khung này bị gỡ khi còn đang mở: phải mở khóa cuộn.
  useEffect(() => syncScrollLock, [hidden]);

  useEffect(() => {
    // Xét lại thêm hai lần, vì các khối đang nổi lên còn dịch chuyển tới gần 2 giây sau khi cuộn.
    let timers: number[] = [];
    const dodge = () => {
      const button = buttonRef.current;
      if (!button || document.querySelector("dialog[open]")) return;
      button.style.setProperty("--lift", `${-liftFor(button)}px`);
    };
    const onScroll = () => {
      setAtTop(window.scrollY < TOP_ZONE);
      timers.forEach(window.clearTimeout);
      timers = [180, 900, 1900].map((wait) => window.setTimeout(dodge, wait));
    };
    onScroll();
    const settled = window.setTimeout(dodge, 2000);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      [...timers, settled].forEach(window.clearTimeout);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [hidden]);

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
        ref={buttonRef}
        type="button"
        onClick={() => show()}
        onPointerEnter={warmUp}
        onPointerDown={warmUp}
        onFocus={warmUp}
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
        onCancel={(e) => {
          if (e.target !== e.currentTarget) return;
          e.preventDefault();
          close();
        }}
        onClose={(e) => {
          if (e.target !== e.currentTarget || e.currentTarget.open) return;
          syncScrollLock();
          window.speechSynthesis?.cancel();
          setOpen(false);
        }}
      >
        {used && (
          <SafePart fallback={<ReloadNote onClose={close}>Chưa mở được trợ lý vì mạng không ổn định. Kiểm tra kết nối rồi tải lại trang nhé.</ReloadNote>}>
            <AIChat variant="panel" onClose={close} question={question} />
          </SafePart>
        )}
      </dialog>
    </>
  );
}
