/**
 * Quy tắc kiểm tra đơn đặt trước — dùng chung cho form (trình duyệt) và API (máy chủ),
 * để hai bên luôn chấp nhận / từ chối cùng một dữ liệu.
 */

/** Số viên trong mỗi gói đặt trước. */
export const PLAN_SIZES = [1, 3, 6] as const;
export type PlanSize = (typeof PLAN_SIZES)[number];

/** 34 tỉnh, thành (gợi ý trong form và để Trợ lý nhận ra địa danh khách nhắc tới). */
export const PROVINCES = [
  "Hà Nội", "TP. Hồ Chí Minh", "Hải Phòng", "Đà Nẵng", "Cần Thơ", "Huế",
  "An Giang", "Bắc Ninh", "Cà Mau", "Cao Bằng", "Đắk Lắk", "Điện Biên", "Đồng Nai", "Đồng Tháp",
  "Gia Lai", "Hà Tĩnh", "Hưng Yên", "Khánh Hòa", "Lai Châu", "Lâm Đồng", "Lạng Sơn", "Lào Cai",
  "Nghệ An", "Ninh Bình", "Phú Thọ", "Quảng Ngãi", "Quảng Ninh", "Quảng Trị", "Sơn La", "Tây Ninh",
  "Thái Nguyên", "Thanh Hóa", "Tuyên Quang", "Vĩnh Long",
];

/** Độ dài tối đa của từng trường (ký tự). */
export const FIELD_LIMITS = {
  name: 120,
  phone: 20,
  email: 160,
  province: 80,
  address: 300,
  note: 500,
} as const;

export type RegisterInput = {
  name: string;
  phone: string;
  email: string;
  province: string;
  address: string;
  note: string;
  /** Số viên trong gói. Giữ tên `months` vì các đơn đã lưu trong kho dùng tên này. */
  months: number;
  zaloReminder: boolean;
  consent: boolean;
};

export type RegisterErrors = Partial<Record<keyof RegisterInput | "form", string>>;

const PHONE_RE = /^(0|\+?84)(3|5|7|8|9)\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isPlanSize = (value: number): value is PlanSize => (PLAN_SIZES as readonly number[]).includes(value);

/** Cắt khoảng trắng thừa và giới hạn độ dài; giá trị không phải chuỗi → "". */
export function cleanText(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";
}

/** Bỏ dấu cách, chấm, gạch, ngoặc mà người dùng hay gõ kèm số điện thoại. */
export const compactPhone = (raw: string) => raw.replace(/[\s.()-]/g, "");

/** Chuẩn hóa về dạng 0xxxxxxxxx để lưu và chống trùng (+84 / 84 → 0). */
export const normalizePhone = (raw: string) => compactPhone(raw).replace(/^\+?84/, "0");

export const isPhone = (raw: string) => PHONE_RE.test(compactPhone(raw));

export function validateRegistration(input: RegisterInput): RegisterErrors {
  const errors: RegisterErrors = {};
  if (input.name.trim().length < 2) errors.name = "Vui lòng nhập họ tên.";
  if (!isPhone(input.phone)) errors.phone = "Số điện thoại chưa hợp lệ (VD: 0912\u00a0345\u00a0678).";
  if (input.email.trim() && !EMAIL_RE.test(input.email.trim())) errors.email = "Email chưa hợp lệ.";
  if (!input.province.trim()) errors.province = "Vui lòng nhập tỉnh/thành.";
  if (input.address.trim().length < 5) errors.address = "Vui lòng nhập địa chỉ nhận hàng.";
  if (!isPlanSize(input.months)) errors.months = "Vui lòng chọn gói.";
  if (!input.consent) errors.consent = "Vui lòng đồng ý để chúng tôi liên hệ xác nhận.";
  return errors;
}

/** Dữ liệu thô từ yêu cầu JSON → dữ liệu đã làm sạch (chưa kiểm tra hợp lệ). */
export function sanitizeRegistration(body: Record<string, unknown>): RegisterInput {
  return {
    name: cleanText(body.name, FIELD_LIMITS.name),
    phone: compactPhone(cleanText(body.phone, FIELD_LIMITS.phone)),
    email: cleanText(body.email, FIELD_LIMITS.email),
    province: cleanText(body.province, FIELD_LIMITS.province),
    address: cleanText(body.address, FIELD_LIMITS.address),
    note: cleanText(body.note, FIELD_LIMITS.note),
    months: Number(body.months),
    zaloReminder: body.zaloReminder === true,
    consent: body.consent === true,
  };
}
