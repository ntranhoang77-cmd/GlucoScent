import { FIELD_LIMITS, cleanText, isPhone, isPlanMonths, normalizePhone } from "./registerSchema";

/** Trợ lý AI → form đặt trước: điền sẵn thông tin, người dùng tự xem lại và gửi. */
export type OrderPrefill = { name?: string; phone?: string; province?: string; address?: string; note?: string; months?: number };

const EVENT = "glucoscent:prefill";
/** Đơn soạn từ trang khác được giữ trong thẻ hiện tại cho tới khi form mở ra. */
const STORAGE_KEY = "glucoscent:prefill:v1";

/** Chỉ giữ các trường hợp lệ để điền vào form. */
export function cleanPrefill(raw: unknown): OrderPrefill {
  const input = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const order: OrderPrefill = {};
  for (const key of ["name", "province", "address", "note"] as const) {
    const value = cleanText(input[key], FIELD_LIMITS[key]);
    if (value) order[key] = value;
  }
  const phone = cleanText(input.phone, FIELD_LIMITS.phone);
  if (isPhone(phone)) order.phone = normalizePhone(phone);
  const months = Number(input.months);
  if (isPlanMonths(months)) order.months = months;
  return order;
}

export function sendPrefill(order: OrderPrefill) {
  // Form đang mở trên trang này sẽ nhận ngay và chặn lại; nếu không thì giữ lại để form ở trang đăng ký đọc.
  const received = !window.dispatchEvent(new CustomEvent<OrderPrefill>(EVENT, { detail: order, cancelable: true }));
  if (received) return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(order));
  } catch {
    // Trình duyệt chặn lưu trữ (chế độ riêng tư…): người dùng tự điền form.
  }
}

function takeStored(): unknown {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    window.sessionStorage.removeItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function onPrefill(handler: (order: OrderPrefill) => void) {
  const waiting = cleanPrefill(takeStored());
  if (Object.keys(waiting).length) handler(waiting);
  const listener = (e: Event) => {
    e.preventDefault();
    handler(cleanPrefill((e as CustomEvent<unknown>).detail));
  };
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
