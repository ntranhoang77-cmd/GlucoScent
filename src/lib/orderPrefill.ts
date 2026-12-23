import { cleanPrefill, type OrderPrefill } from "./agent";

/** Trợ lý AI → form đặt trước (cùng một trang): điền sẵn thông tin, người dùng tự xem lại và gửi. */
const EVENT = "glucoscent:prefill";

export function sendPrefill(order: OrderPrefill) {
  window.dispatchEvent(new CustomEvent<OrderPrefill>(EVENT, { detail: order }));
}

export function onPrefill(handler: (order: OrderPrefill) => void) {
  const listener = (e: Event) => handler(cleanPrefill((e as CustomEvent<unknown>).detail));
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
