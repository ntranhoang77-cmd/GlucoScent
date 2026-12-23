import type { Registration } from "./registrations";

const vnTime = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

const formatPhone = (p: string) => (/^0\d{9}$/.test(p) ? `${p.slice(0, 4)} ${p.slice(4, 7)} ${p.slice(7)}` : p);

const COLUMNS: Array<[string, (r: Registration) => string | number]> = [
  ["Mã đơn", (r) => r.code],
  // Dạng 2026-12-23 21:30: bảng tính ở mọi ngôn ngữ đều hiểu đúng ngày tháng.
  ["Thời gian (giờ VN)", (r) => vnTime.format(new Date(r.createdAt))],
  ["Họ tên", (r) => r.name],
  // Tách nhóm số để bảng tính không làm mất số 0 đầu.
  ["Số điện thoại", (r) => formatPhone(r.phone)],
  ["Email", (r) => r.email],
  ["Tỉnh/Thành", (r) => r.province],
  ["Địa chỉ", (r) => r.address],
  ["Gói (tháng)", (r) => r.months],
  ["Tạm tính (đ)", (r) => r.total],
  ["Nhắc lịch Zalo", (r) => (r.zaloReminder ? "Có" : "Không")],
  ["Ghi chú", (r) => r.note],
];

function cell(value: string | number) {
  if (typeof value === "number") return String(value);
  // Chữ khách nhập bắt đầu bằng = + - @ được thêm dấu ' để bảng tính không hiểu nhầm là công thức.
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Danh sách đơn → CSV (UTF-8). `bom` để Excel mở đúng tiếng Việt. */
export function ordersToCsv(orders: readonly Registration[], { bom = false } = {}) {
  const rows = [COLUMNS.map(([label]) => cell(label)), ...orders.map((o) => COLUMNS.map(([, read]) => cell(read(o))))];
  return `${bom ? "\uFEFF" : ""}${rows.map((r) => r.join(",")).join("\r\n")}\r\n`;
}
