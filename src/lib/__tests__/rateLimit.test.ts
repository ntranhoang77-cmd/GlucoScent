import { describe, expect, it } from "vitest";
import { clientIp, createRateLimiter } from "@/lib/rateLimit";

describe("createRateLimiter", () => {
  it("chặn khi vượt giới hạn trong cửa sổ và mở lại khi hết cửa sổ", () => {
    const limited = createRateLimiter({ limit: 3, windowMs: 1000 });
    expect([0, 10, 20].map((t) => limited("a", t))).toEqual([false, false, false]);
    expect(limited("a", 30)).toBe(true);
    expect(limited("b", 30)).toBe(false);
    expect(limited("a", 1500)).toBe(false);
  });

  it("dọn khóa cũ khi vượt số khóa tối đa", () => {
    const limited = createRateLimiter({ limit: 1, windowMs: 100, maxKeys: 2 });
    limited("x", 0);
    limited("y", 0);
    limited("z", 500);
    expect(limited("x", 500)).toBe(false);
  });
});

describe("clientIp", () => {
  const req = (headers: Record<string, string>) => new Request("http://localhost/api", { headers });
  it("ưu tiên địa chỉ đầu tiên trong x-forwarded-for", () => {
    expect(clientIp(req({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" }))).toBe("203.0.113.5");
    expect(clientIp(req({ "x-real-ip": "198.51.100.7" }))).toBe("198.51.100.7");
    expect(clientIp(req({}))).toBe("unknown");
  });
});
