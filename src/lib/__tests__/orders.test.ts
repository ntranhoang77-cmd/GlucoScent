import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Kho Blob giả trong bộ nhớ, cùng cách dùng với @vercel/blob. */
const files = new Map<string, string>();
const calls = { get: 0, put: 0 };
let down = false;
vi.mock("@vercel/blob", () => ({
  put: async (path: string, body: string, options: { access: string; allowOverwrite?: boolean }) => {
    if (down) throw new Error("Blob tạm ngưng");
    if (options.access !== "private") throw new Error("Phải lưu riêng tư");
    if (files.has(path) && !options.allowOverwrite) throw new Error("Tệp đã tồn tại");
    calls.put++;
    files.set(path, body);
  },
  get: async (path: string) => {
    calls.get++;
    const body = files.get(path);
    return body === undefined ? null : { statusCode: 200, stream: new Response(body).body };
  },
  list: async ({ prefix }: { prefix: string }) => ({
    blobs: [...files.keys()].filter((k) => k.startsWith(prefix)).map((pathname) => ({ pathname })),
    hasMore: false,
  }),
  del: async (path: string) => void files.delete(path),
}));

import { GET } from "@/app/api/orders/route";
import { POST } from "@/app/api/register/route";
import { ordersToCsv } from "@/lib/ordersCsv";
import { listRegistrations } from "@/lib/registrationStore";
import { saveRegistration, type Registration } from "@/lib/registrations";

const order = (code: string, createdAt: string, extra: Partial<Registration> = {}): Registration => ({
  code,
  createdAt,
  name: "Nguyễn Văn An",
  phone: "0912345678",
  email: "",
  province: "Hà Nội",
  address: "12 Phố Huế, Hai Bà Trưng",
  note: "",
  months: 3,
  total: 240000,
  zaloReminder: true,
  consent: true,
  source: "",
  ...extra,
});

const fetchOrders = (query: string) => GET(new Request(`https://gluco.test/api/orders${query}`));

beforeEach(() => {
  files.clear();
  calls.get = calls.put = 0;
  down = false;
  vi.stubEnv("BLOB_READ_WRITE_TOKEN", "test");
  vi.stubEnv("ORDERS_EXPORT_KEY", "khoa-thu-nghiem");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("lưu và xuất đơn đặt trước", () => {
  it("mỗi đơn là một tệp riêng, xuất ra theo thứ tự cũ trước mới sau", async () => {
    await expect(saveRegistration(order("GS-BBB222", "2026-12-23T10:00:00.000Z"))).resolves.toBe("blob");
    await saveRegistration(order("GS-AAA222", "2026-12-22T10:00:00.000Z"));
    expect((await listRegistrations()).map((o) => o.code)).toEqual(["GS-AAA222", "GS-BBB222"]);
  });

  it("lần làm mới sau không phải mở lại từng đơn cũ", async () => {
    for (let i = 0; i < 5; i++) await saveRegistration(order(`GS-AAAA2${i + 2}`, `2026-12-2${i}T00:00:00.000Z`));
    await listRegistrations();
    calls.get = calls.put = 0;
    expect(await listRegistrations()).toHaveLength(5);
    expect(calls).toEqual({ get: 1, put: 0 });
  });

  it("đơn bị xóa trong kho thì biến mất khỏi bảng", async () => {
    await saveRegistration(order("GS-AAA222", "2026-12-22T10:00:00.000Z"));
    await saveRegistration(order("GS-BBB222", "2026-12-23T10:00:00.000Z"));
    await listRegistrations();
    files.delete([...files.keys()].find((k) => k.includes("GS-AAA222")) ?? "");
    expect((await listRegistrations()).map((o) => o.code)).toEqual(["GS-BBB222"]);
  });

  it("webhook hỏng không làm mất đơn; kho hỏng mà không còn nơi nào khác thì báo lỗi", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("REGISTER_WEBHOOK_URL", "https://hooks.example.test/x");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("down", { status: 500 })));
    await expect(saveRegistration(order("GS-AAA222", "2026-12-22T10:00:00.000Z"))).resolves.toBe("blob");
    down = true;
    await expect(saveRegistration(order("GS-BBB222", "2026-12-23T10:00:00.000Z"))).rejects.toThrow();
  });

  it("gửi lại y hệt thì giữ mã cũ, đặt thêm gói khác cùng số điện thoại là đơn mới", async () => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    const form = { name: "Khách Thử", phone: "0987 000 111", province: "Huế", address: "1 Đường Thử", months: 1, consent: true };
    const send = async (body: object) =>
      (await POST(new Request("https://gluco.test/api/register", { method: "POST", body: JSON.stringify(body) }))).json();

    const first = await send(form);
    expect(first).toMatchObject({ ok: true, total: 80_000 });
    expect(await send({ ...form, phone: "+84987000111" })).toMatchObject({ code: first.code, total: 80_000 });
    const more = await send({ ...form, months: 6 });
    expect(more).toMatchObject({ ok: true, total: 480_000 });
    expect(more.code).not.toBe(first.code);
    expect((await listRegistrations()).map((o) => o.months).sort()).toEqual([1, 6]);
  });

  it("CSV: giờ Việt Nam, giữ số 0 đầu, chặn chèn công thức", () => {
    const csv = ordersToCsv([order("GS-AAA222", "2026-12-22T17:30:00.000Z", { name: '=HYPERLINK("x")', note: 'gọi "sau 18h"' })]);
    const [header, row] = csv.split("\r\n");
    expect(header).toBe("Mã đơn,Thời gian (giờ VN),Họ tên,Số điện thoại,Email,Tỉnh/Thành,Địa chỉ,Gói (viên),Tạm tính (đ),Nhắc lịch Zalo,Ghi chú");
    expect(row).toBe(`GS-AAA222,2026-12-23 00:30,"'=HYPERLINK(""x"")",0912 345 678,,Hà Nội,"12 Phố Huế, Hai Bà Trưng",3,240000,Có,"gọi ""sau 18h"""`);
  });

  it("chỉ mở được bằng đúng khóa", async () => {
    await saveRegistration(order("GS-AAA222", "2026-12-22T10:00:00.000Z"));
    expect((await fetchOrders("")).status).toBe(404);
    expect((await fetchOrders("?key=sai")).status).toBe(404);
    const ok = await fetchOrders("?key=khoa-thu-nghiem");
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("no-store");
    expect(await ok.text()).toContain("GS-AAA222");
    vi.stubEnv("ORDERS_EXPORT_KEY", "");
    expect((await fetchOrders("?key=")).status).toBe(404);
  });

  it("kiểm tra kho: ghi, đọc rồi xóa sạch đơn thử", async () => {
    expect(await (await fetchOrders("?key=khoa-thu-nghiem&kiemtra=1")).json()).toEqual({ ok: true, store: "blob" });
    expect(files.size).toBe(0);
  });
});
