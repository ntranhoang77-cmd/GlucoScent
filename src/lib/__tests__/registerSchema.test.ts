import { describe, expect, it } from "vitest";
import {
  FIELD_LIMITS,
  normalizePhone,
  sanitizeRegistration,
  validateRegistration,
  type RegisterInput,
} from "@/lib/registerSchema";

const valid: RegisterInput = {
  name: "Nguyễn Văn An",
  phone: "0912 345 678",
  email: "",
  province: "Hà Nội",
  address: "12 Phố Huế, Hai Bà Trưng",
  note: "",
  months: 3,
  zaloReminder: true,
  consent: true,
};

describe("validateRegistration", () => {
  it("chấp nhận đơn hợp lệ", () => {
    expect(validateRegistration(valid)).toEqual({});
  });

  it.each(["0912345678", "0912 345 678", "0912.345.678", "(091) 234-5678", "+84912345678", "84 912 345 678", "0387654321"])(
    "chấp nhận số điện thoại %s",
    (phone) => {
      expect(validateRegistration({ ...valid, phone }).phone).toBeUndefined();
    },
  );

  it.each(["0123456789", "091234567", "09123456789", "abc", "", "+1 202 555 0100"])("từ chối số điện thoại %s", (phone) => {
    expect(validateRegistration({ ...valid, phone }).phone).toMatch(/Số điện thoại/);
  });

  it("email là tùy chọn nhưng phải đúng định dạng nếu có", () => {
    expect(validateRegistration({ ...valid, email: "" }).email).toBeUndefined();
    expect(validateRegistration({ ...valid, email: "an@example.vn" }).email).toBeUndefined();
    expect(validateRegistration({ ...valid, email: "an@" }).email).toBeDefined();
  });

  it("bắt buộc đồng ý, gói hợp lệ, họ tên và địa chỉ", () => {
    const errors = validateRegistration({ ...valid, consent: false, months: 2, name: "A", address: "abc", province: " " });
    expect(Object.keys(errors).sort()).toEqual(["address", "consent", "months", "name", "province"]);
  });
});

describe("normalizePhone", () => {
  it("đưa về dạng 0xxxxxxxxx", () => {
    expect(normalizePhone("+84 912 345 678")).toBe("0912345678");
    expect(normalizePhone("84912345678")).toBe("0912345678");
    expect(normalizePhone("0912.345.678")).toBe("0912345678");
  });
});

describe("sanitizeRegistration", () => {
  it("làm sạch khoảng trắng, cắt độ dài và ép kiểu an toàn", () => {
    const input = sanitizeRegistration({
      name: "  Trần   Thị   Bình  ",
      phone: " 0912 345 678 ",
      email: 42,
      province: "Đà Nẵng",
      address: "x".repeat(1000),
      note: undefined,
      months: "6",
      zaloReminder: "true",
      consent: true,
    });
    expect(input.name).toBe("Trần Thị Bình");
    expect(input.phone).toBe("0912345678");
    expect(input.email).toBe("");
    expect(input.address).toHaveLength(FIELD_LIMITS.address);
    expect(input.note).toBe("");
    expect(input.months).toBe(6);
    expect(input.zaloReminder).toBe(false);
    expect(input.consent).toBe(true);
  });
});
