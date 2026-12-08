import { createHmac, randomInt } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * Lưu đơn đặt trước (chỉ dùng phía máy chủ).
 *
 * 1. Có REGISTER_WEBHOOK_URL → gửi JSON tới webhook (Google Apps Script / CRM / Zapier / n8n…).
 *    Nếu có REGISTER_WEBHOOK_SECRET, kèm header X-GlucoScent-Signature = HMAC-SHA256(body).
 * 2. Không có webhook → ghi thêm một dòng JSON vào data/registrations.jsonl
 *    (phù hợp máy chủ tự quản `npm start`; KHÔNG bền vững trên nền tảng serverless).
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

const STORE_FILE = path.join(process.cwd(), "data", "registrations.jsonl");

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

async function appendToFile(record: Registration) {
  await mkdir(path.dirname(STORE_FILE), { recursive: true });
  await appendFile(STORE_FILE, `${JSON.stringify(record)}\n`, "utf8");
}

export async function saveRegistration(record: Registration): Promise<"webhook" | "file"> {
  const url = process.env.REGISTER_WEBHOOK_URL;
  try {
    if (url) {
      await sendWebhook(url, record);
      return "webhook";
    }
    await appendToFile(record);
    return "file";
  } catch (err) {
    throw err instanceof StorageError ? err : new StorageError(err instanceof Error ? err.message : String(err));
  }
}

/* ---------------- Chống spam đơn giản (bộ nhớ trong tiến trình) ---------------- */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();
const recentByPhone = new Map<string, { code: string; total: number; at: number }>();

/** true nếu IP đã gửi quá nhiều đơn trong 10 phút gần nhất. */
export function isRateLimited(ip: string, now = Date.now()) {
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) {
    for (const [key, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
  }
  return list.length > MAX_PER_WINDOW;
}

/** Cùng số điện thoại gửi lại trong 10 phút (bấm 2 lần, mạng chập chờn…) → trả lại mã cũ thay vì tạo đơn trùng. */
export function findRecentDuplicate(phone: string, now = Date.now()) {
  const hit = recentByPhone.get(phone);
  return hit && now - hit.at < WINDOW_MS ? hit : null;
}

export function rememberSubmission(phone: string, code: string, total: number, now = Date.now()) {
  recentByPhone.set(phone, { code, total, at: now });
  if (recentByPhone.size > 5000) {
    for (const [key, v] of recentByPhone) if (now - v.at >= WINDOW_MS) recentByPhone.delete(key);
  }
}

export function clientIp(request: Request) {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : request.headers.get("x-real-ip"))?.trim() || "unknown";
}
