/** Mở khung trợ lý nổi, hoặc hộp đọc màu từ ảnh, từ bất kỳ nút nào trên trang. */
const ASSISTANT = "glucoscent:assistant";
const PHOTO = "glucoscent:photo";

/** Trả về false nếu trang hiện tại không có nơi nào nhận. */
const send = (name: string, detail?: string) => !window.dispatchEvent(new CustomEvent(name, { detail, cancelable: true }));

function listen(name: string, handler: (detail?: string) => void) {
  const listener = (e: Event) => {
    e.preventDefault();
    const { detail } = e as CustomEvent<unknown>;
    handler(typeof detail === "string" ? detail : undefined);
  };
  window.addEventListener(name, listener);
  return () => window.removeEventListener(name, listener);
}

/** Mở khung trợ lý nổi, có thể kèm sẵn câu hỏi. */
export const openAssistant = (question?: string) => send(ASSISTANT, question);
export const onOpenAssistant = (handler: (question?: string) => void) => listen(ASSISTANT, handler);

/** Mở hộp đọc màu từ ảnh của khung trò chuyện đang có trên trang. */
export const openPhotoReader = () => send(PHOTO);
export const onOpenPhotoReader = (handler: () => void) => listen(PHOTO, () => handler());
