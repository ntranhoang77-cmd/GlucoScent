const DURATION = 320;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Khối nào đang mở ra hoặc khép lại: bấm giữa chừng thì đi tiếp từ đúng chiều cao hiện tại. */
const running = new WeakMap<HTMLElement, Animation>();

/**
 * Bấm vào <summary>: phần trả lời mở ra hoặc khép lại êm thay vì bật cụp một cái.
 * Dùng cho mọi <details> có đúng một khối nội dung (cắt phần tràn) đặt sau <summary>; phím Enter và phím cách cũng đi qua đây.
 * Giảm chuyển động hoặc trình duyệt cũ: để trình duyệt tự mở như thường.
 */
export function foldDetails(event: MouseEvent) {
  const summary = event.target instanceof Element ? event.target.closest("summary") : null;
  const details = summary?.parentElement;
  const body = summary?.nextElementSibling;
  if (event.defaultPrevented || !(details instanceof HTMLDetailsElement) || !(body instanceof HTMLElement)) return;
  if (!("motion" in document.documentElement.dataset) || !body.animate) return;

  event.preventDefault();
  const closing = details.open && !("folding" in details.dataset);
  const from = details.open ? body.offsetHeight : 0;
  running.get(details)?.cancel();

  if (closing) details.dataset.folding = "";
  else delete details.dataset.folding;
  details.open = true;

  const to = closing ? 0 : body.offsetHeight;
  const animation = body.animate(
    [
      { height: `${from}px`, opacity: closing ? 1 : 0.2 },
      { height: `${to}px`, opacity: closing ? 0 : 1 },
    ],
    { duration: DURATION, easing: EASE },
  );
  running.set(details, animation);
  animation.onfinish = () => {
    if (closing) details.open = false;
    delete details.dataset.folding;
  };
}
