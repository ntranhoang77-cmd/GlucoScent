import { del } from "@vercel/blob";
import { createHash, timingSafeEqual } from "node:crypto";
import { ordersToCsv } from "@/lib/ordersCsv";
import { hasBlobStore, listRegistrations, readJson, saveToBlob } from "@/lib/registrationStore";
import { createOrderCode, type Registration } from "@/lib/registrations";

/**
 * Bảng đơn đặt trước cho người phụ trách (Google Sheets đọc bằng IMPORTDATA).
 *   GET /api/orders?key=<ORDERS_EXPORT_KEY>          → CSV
 *   …&tai=1                                          → tải tệp CSV mở được bằng Excel
 *   …&kiemtra=1                                      → ghi, đọc rồi xóa một đơn thử để kiểm tra kho lưu
 * Sai hoặc thiếu khóa → 404 (không tiết lộ là có trang này).
 */
const digest = (value: string) => createHash("sha256").update(value).digest();

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const secret = process.env.ORDERS_EXPORT_KEY;
  if (!secret || !timingSafeEqual(digest(params.get("key") ?? ""), digest(secret))) {
    return new Response("Not found", { status: 404, headers: HEADERS });
  }

  try {
    if (params.has("kiemtra")) return Response.json(await checkStore(), { headers: HEADERS });
    const download = params.has("tai");
    const csv = ordersToCsv(await listRegistrations(), { bom: download });
    return new Response(csv, {
      headers: {
        ...HEADERS,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="glucoscent-don-dat-truoc.csv"`,
      },
    });
  } catch (err) {
    console.error("[orders] Không đọc được danh sách đơn:", err instanceof Error ? err.message : err);
    return new Response("Chưa đọc được danh sách đơn, hãy thử lại sau.", { status: 503, headers: HEADERS });
  }
}

async function checkStore() {
  if (!hasBlobStore()) return { ok: false, store: "file" };
  const probe: Registration = {
    code: createOrderCode(),
    createdAt: new Date().toISOString(),
    name: "Kiểm tra kho lưu",
    phone: "",
    email: "",
    province: "",
    address: "",
    note: "",
    months: 1,
    total: 0,
    zaloReminder: false,
    consent: true,
    source: "kiemtra",
  };
  const pathname = await saveToBlob(probe, "kiemtra/");
  const saved = await readJson<Registration>(pathname);
  await del(pathname);
  return { ok: saved?.code === probe.code, store: "blob" };
}
