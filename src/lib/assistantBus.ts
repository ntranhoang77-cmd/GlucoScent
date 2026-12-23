/** Mở khung trợ lý nổi từ bất kỳ nút nào trên trang, có thể kèm sẵn câu hỏi. */
const EVENT = "glucoscent:assistant";

/** Trả về false nếu trang hiện tại không có khung trợ lý nổi. */
export function openAssistant(question?: string) {
  return !window.dispatchEvent(new CustomEvent(EVENT, { detail: question, cancelable: true }));
}

export function onOpenAssistant(handler: (question?: string) => void) {
  const listener = (e: Event) => {
    e.preventDefault();
    const { detail } = e as CustomEvent<unknown>;
    handler(typeof detail === "string" ? detail : undefined);
  };
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
