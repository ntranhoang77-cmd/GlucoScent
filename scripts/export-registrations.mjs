#!/usr/bin/env node
/**
 * Xuất đơn đặt trước (data/registrations.jsonl) ra CSV mở được bằng Excel / Google Sheets.
 *
 *   npm run export:csv                       → data/registrations.csv
 *   node scripts/export-registrations.mjs in.jsonl out.csv
 *
 * - Có BOM UTF-8 để Excel hiển thị đúng tiếng Việt.
 * - Số điện thoại được tách nhóm (0912 345 678) để Excel không làm mất số 0 đầu.
 * - Ô bắt đầu bằng = + - @ được thêm dấu ' phía trước (chống chèn công thức).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const input = path.resolve(process.argv[2] ?? "data/registrations.jsonl");
const output = path.resolve(process.argv[3] ?? input.replace(/\.jsonl$/, "") + ".csv");

if (!existsSync(input)) {
  console.error(`Không tìm thấy ${path.relative(process.cwd(), input)} — chưa có đơn nào được lưu ở chế độ tệp.`);
  process.exit(1);
}

const COLUMNS = [
  ["code", "Mã đơn"],
  ["createdAt", "Thời gian (giờ VN)"],
  ["name", "Họ tên"],
  ["phone", "Số điện thoại"],
  ["email", "Email"],
  ["province", "Tỉnh/Thành"],
  ["address", "Địa chỉ"],
  ["note", "Ghi chú"],
  ["months", "Số tháng"],
  ["total", "Tạm tính (đ)"],
  ["zaloReminder", "Nhắc lịch Zalo"],
];

const timeParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** ISO → "dd/mm/yyyy HH:MM" theo giờ Việt Nam. */
function formatTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = Object.fromEntries(timeParts.formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
}

const formatPhone = (p) => (/^0\d{9}$/.test(p) ? `${p.slice(0, 4)} ${p.slice(4, 7)} ${p.slice(7)}` : p);

function cell(value) {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const rows = [];
let skipped = 0;
for (const [i, line] of readFileSync(input, "utf8").split(/\r?\n/).entries()) {
  if (!line.trim()) continue;
  try {
    const r = JSON.parse(line);
    rows.push({
      ...r,
      createdAt: r.createdAt ? formatTime(r.createdAt) : "",
      phone: formatPhone(r.phone ?? ""),
      zaloReminder: r.zaloReminder ? "Có" : "Không",
    });
  } catch {
    skipped++;
    console.warn(`Bỏ qua dòng ${i + 1}: không phải JSON hợp lệ.`);
  }
}

const csv = [COLUMNS.map(([, label]) => cell(label)).join(","), ...rows.map((r) => COLUMNS.map(([key]) => cell(r[key])).join(","))].join("\r\n");
writeFileSync(output, "﻿" + csv + "\r\n", "utf8");
console.log(`Đã xuất ${rows.length} đơn → ${path.relative(process.cwd(), output)}${skipped ? ` (bỏ qua ${skipped} dòng lỗi)` : ""}`);
