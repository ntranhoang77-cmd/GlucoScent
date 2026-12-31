import { createHash, createHmac, randomInt } from "node:crypto";
import { clientIp, createRateLimiter } from "./rateLimit";
import type { RegisterInput } from "./registerSchema";
import { appendToFile, hasBlobStore, saveToBlob } from "./registrationStore";

/**
 * Lưu đơn đặt trước (chỉ dùng phía máy chủ).
 *
 * - Có BLOB_READ_WRITE_TOKEN (Vercel tự thêm khi nối kho Blob) → lưu vào kho riêng tư, xem registrationStore.ts.
 * - Có REGISTER_WEBHOOK_URL → gửi thêm JSON tới webhook (Google Apps Script / CRM / Zapier / n8n…).
 *   Nếu có REGISTER_WEBHOOK_SECRET, kèm header X-GlucoScent-Signature = HMAC-SHA256(body).
 * - Không có cả hai → ghi thêm một dòng JSON vào data/registrations.jsonl
 *   (phù hợp máy chủ tự quản `npm start`; KHÔNG dùng được trên nền tảng serverless như Vercel).
 * Chỉ cần một nơi lưu thành công là đơn được tính là đã nhận.
 */

export type Registration = {
  code: string;
  createdAt: string;
  name: string;
  phone: string;
  email: string;
  province: string;
  address: string;
  note: string;
  /** Số viên trong gói (tên cũ, giữ để đọc được các đơn đã lưu). */
  months: number;
  total: number;
  zaloReminder: boolean;
  consent: true;
  source: string;
};

export class StorageError extends Error {}

// Bỏ các ký tự dễ nhầm (0/O, 1/I/L) để khách đọc mã qua điện thoại dễ hơn.
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function createOrderCode() {
  let s = "";
  for (let i = 0; i < 6; i++) s += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return `GS-${s}`;
}

async function sendWebhook(url: string, record: Registration) {
  const body = JSON.stringify({ type: "glucoscent.registration", data: record });
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const secret = process.env.REGISTER_WEBHOOK_SECRET;
  if (secret) headers["X-GlucoScent-Signature"] = createHmac("sha256", secret).update(body).digest("hex");

  const res = await fetch(url, {
    method: "POST",
    headers,
    body,
    signal: AbortSignal.timeout(10_000),
    redirect: "follow", // Google Apps Script trả về 302 tới googleusercontent.com
  });
  if (!res.ok) throw new StorageError(`Webhook trả về HTTP ${res.status}`);
}

/** Lưu đơn; trả về tên các nơi đã lưu được ("blob", "webhook", "blob+webhook" hoặc "file"). */
export async function saveRegistration(record: Registration): Promise<string> {
  const webhook = process.env.REGISTER_WEBHOOK_URL;
  const targets: Array<[string, Promise<unknown>]> = [];
  if (hasBlobStore()) targets.push(["blob", saveToBlob(record)]);
  if (webhook) targets.push(["webhook", sendWebhook(webhook, record)]);
  if (!targets.length) targets.push(["file", appendToFile(record)]);

  const results = await Promise.allSettled(targets.map(([, saving]) => saving));
  const failures = results.flatMap((r, i) =>
    r.status === "rejected" ? [`${targets[i][0]}: ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`] : [],
  );
  if (failures.length === targets.length) throw new StorageError(failures.join("; "));
  if (failures.length) console.error(`[register] ${record.code} chưa gửi được tới ${failures.join("; ")}`);
  return targets.flatMap(([name], i) => (results[i].status === "fulfilled" ? [name] : [])).join("+");
}

/* ---------------- Chống spam đơn giản (bộ nhớ trong tiến trình) ---------------- */

const WINDOW_MS = 10 * 60 * 1000;
const recent = new Map<string, { code: string; total: number; at: number }>();

/** true nếu IP đã gửi quá 5 đơn trong 10 phút gần nhất. */
export const isRateLimited = createRateLimiter({ limit: 5, windowMs: WINDOW_MS });

/** Dấu nhận dạng nội dung đơn. Đổi gói, sửa địa chỉ hay thêm ghi chú thì thành đơn khác. */
export const submissionKey = (input: RegisterInput) => createHash("sha256").update(JSON.stringify(input)).digest("hex");

/** Gửi lại y hệt trong 10 phút (bấm 2 lần, mạng chập chờn…) → trả lại mã cũ thay vì tạo đơn trùng. */
export function findRecentDuplicate(key: string, now = Date.now()) {
  const hit = recent.get(key);
  return hit && now - hit.at < WINDOW_MS ? hit : null;
}

export function rememberSubmission(key: string, code: string, total: number, now = Date.now()) {
  recent.set(key, { code, total, at: now });
  if (recent.size > 5000) {
    for (const [old, v] of recent) if (now - v.at >= WINDOW_MS) recent.delete(old);
  }
}

export { clientIp };
