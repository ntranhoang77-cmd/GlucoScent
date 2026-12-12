import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  StorageError,
  createOrderCode,
  findRecentDuplicate,
  rememberSubmission,
  saveRegistration,
  type Registration,
} from "@/lib/registrations";

const record: Registration = {
  code: "GS-ABC234",
  createdAt: "2026-12-12T00:00:00.000Z",
  name: "Nguyễn Văn An",
  phone: "0912345678",
  email: "",
  province: "Hà Nội",
  address: "12 Phố Huế",
  note: "",
  months: 1,
  total: 80000,
  zaloReminder: true,
  consent: true,
  source: "",
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("createOrderCode", () => {
  it("có dạng GS-XXXXXX, không chứa ký tự dễ nhầm", () => {
    for (let i = 0; i < 300; i++) expect(createOrderCode()).toMatch(/^GS-[2-9A-HJKMNP-Z]{6}$/);
  });
});

describe("chống trùng đơn", () => {
  it("trả lại mã cũ trong 10 phút, quá hạn thì bỏ qua", () => {
    rememberSubmission("0900000001", "GS-TEST22", 80000, 0);
    expect(findRecentDuplicate("0900000001", 60_000)?.code).toBe("GS-TEST22");
    expect(findRecentDuplicate("0900000001", 11 * 60_000)).toBeNull();
    expect(findRecentDuplicate("0900000002", 0)).toBeNull();
  });
});

describe("saveRegistration qua webhook", () => {
  it("gửi JSON kèm chữ ký HMAC-SHA256", async () => {
    vi.stubEnv("REGISTER_WEBHOOK_URL", "https://hooks.example.test/glucoscent");
    vi.stubEnv("REGISTER_WEBHOOK_SECRET", "bi-mat");
    const fetchMock = vi.fn(async () => new Response("ok", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(saveRegistration(record)).resolves.toBe("webhook");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://hooks.example.test/glucoscent");
    const body = String(init.body);
    expect(JSON.parse(body)).toEqual({ type: "glucoscent.registration", data: record });
    const signature = (init.headers as Record<string, string>)["X-GlucoScent-Signature"];
    expect(signature).toBe(createHmac("sha256", "bi-mat").update(body).digest("hex"));
  });

  it("báo StorageError khi webhook lỗi", async () => {
    vi.stubEnv("REGISTER_WEBHOOK_URL", "https://hooks.example.test/glucoscent");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("down", { status: 500 })));
    await expect(saveRegistration(record)).rejects.toBeInstanceOf(StorageError);
  });
});
