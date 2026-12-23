import { get, list, put } from "@vercel/blob";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { Registration } from "./registrations";

/**
 * Kho đơn đặt trước trên Vercel Blob (riêng tư) — chỉ dùng phía máy chủ.
 *
 * - Mỗi đơn là một tệp JSON riêng trong orders/ → ghi một lần, không bao giờ ghi đè nhau.
 * - Khi xuất bảng, danh sách tệp là nguồn đúng; export/snapshot.json chỉ là bản gộp để không phải mở lại
 *   từng đơn cũ ở mỗi lần bảng tính làm mới (tiết kiệm hạn mức Blob).
 * Xóa một đơn trong trang quản lý Blob thì đơn đó cũng biến mất khỏi bảng ở lần làm mới sau.
 */
const PREFIX = "orders/";
const SNAPSHOT = "export/snapshot.json";
const JSON_TYPE = "application/json; charset=utf-8";

export const hasBlobStore = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

export async function saveToBlob(record: Registration, prefix = PREFIX) {
  const stamp = record.createdAt.replace(/[^0-9]/g, "").slice(0, 14);
  const pathname = `${prefix}${stamp}-${record.code}.json`;
  await put(pathname, JSON.stringify(record), { access: "private", contentType: JSON_TYPE });
  return pathname;
}

export async function readJson<T>(pathname: string): Promise<T | null> {
  const result = await get(pathname, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  return JSON.parse(await new Response(result.stream).text()) as T;
}

async function listOrderPaths() {
  const paths: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: PREFIX, limit: 1000, cursor });
    paths.push(...page.blobs.map((b) => b.pathname));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return paths.sort(); // tên tệp bắt đầu bằng thời gian → cũ trước, mới sau
}

/** Mọi đơn đã nhận, cũ trước mới sau (để dòng cũ trong bảng tính không bị xê dịch). */
export async function listRegistrations(): Promise<Registration[]> {
  if (!hasBlobStore()) return readLocalFile();

  const paths = await listOrderPaths();
  const snapshot = (await readJson<Record<string, Registration>>(SNAPSHOT).catch(() => null)) ?? {};
  const orders: Record<string, Registration> = {};
  const missing: string[] = [];
  for (const file of paths) {
    if (snapshot[file]) orders[file] = snapshot[file];
    else missing.push(file);
  }
  for (let i = 0; i < missing.length; i += 10) {
    await Promise.all(
      missing.slice(i, i + 10).map(async (file) => {
        const order = await readJson<Registration>(file);
        if (order) orders[file] = order;
      }),
    );
  }
  if (missing.length || Object.keys(snapshot).length !== paths.length) {
    await put(SNAPSHOT, JSON.stringify(orders), { access: "private", allowOverwrite: true, contentType: JSON_TYPE }).catch(
      (err: unknown) => console.warn("[orders] Chưa cập nhật được bản gộp:", err instanceof Error ? err.message : err),
    );
  }
  return paths.flatMap((file) => orders[file] ?? []);
}

/* ---------------- Tệp cục bộ: chỉ khi chạy trên máy hoặc máy chủ tự quản ---------------- */

const STORE_FILE = path.join(process.cwd(), "data", "registrations.jsonl");

export async function appendToFile(record: Registration) {
  await mkdir(path.dirname(STORE_FILE), { recursive: true });
  await appendFile(STORE_FILE, `${JSON.stringify(record)}\n`, "utf8");
}

async function readLocalFile(): Promise<Registration[]> {
  const text = await readFile(STORE_FILE, "utf8").catch(() => "");
  return text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line) as Registration);
}
