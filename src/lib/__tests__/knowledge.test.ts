import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ACTION, PHOTO_RESULT_ACTIONS, TOPICS } from "@/lib/assistant";
import { matchEntries } from "@/lib/agent";
import { HEALTH, SOURCES } from "@/lib/health";
import { KNOWLEDGE, LIBRARY, entryById, questionsOf } from "@/lib/knowledge";
import { PHRASES } from "@/lib/phrases";
import { PLAN_SIZES } from "@/lib/registerSchema";
import { SITE, formatVnd } from "@/lib/site";

const SRC = path.resolve(__dirname, "../..");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return name === "__tests__" ? [] : sourceFiles(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

describe("kho kiến thức", () => {
  it("mã mục không trùng và có câu trả lời", () => {
    const ids = LIBRARY.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of LIBRARY) {
      expect(e.question, e.id).toMatch(/\S/);
      expect(e.answer.length, e.id).toBeGreaterThan(40);
    }
  });

  it("gợi ý hỏi tiếp và câu mẫu đều trỏ tới mục có thật", () => {
    for (const e of LIBRARY) {
      expect(questionsOf(e.next ?? []), e.id).toHaveLength(e.next?.length ?? 0);
      expect(e.next ?? [], e.id).not.toContain(e.id);
    }
    expect(Object.keys(PHRASES).filter((id) => !entryById(id))).toEqual([]);
  });

  it("mục sức khỏe nào cũng có nguồn https", () => {
    for (const e of HEALTH) expect(e.sources?.length, e.id).toBeGreaterThan(0);
    for (const [id, s] of Object.entries(SOURCES)) {
      expect(s.href, id).toMatch(/^https:\/\//);
      expect(s.label, id).toMatch(/\S/);
    }
  });

  it("bấm gợi ý hỏi tiếp thì nhận đúng câu trả lời của mục đó", () => {
    const wrong = LIBRARY.filter((e) => matchEntries(e.question).found[0]?.entry.id !== e.id).map((e) => `${e.id}: ${e.question}`);
    expect(wrong).toEqual([]);
  });

  it("câu hỏi mẫu trong khung chat không trùng nhau", () => {
    const all = TOPICS.flatMap((t) => [...t.questions]);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("gợi ý hành động", () => {
  const ids = new Set(
    sourceFiles(SRC).flatMap((file) => [...readFileSync(file, "utf8").matchAll(/\bid="([a-z0-9-]+)"/g)].map((m) => m[1])),
  );

  it("mọi liên kết trỏ tới trang & mục có thật", () => {
    for (const action of [...Object.values(ACTION), ...PHOTO_RESULT_ACTIONS, ...LIBRARY.flatMap((e) => e.actions ?? [])]) {
      const [pathname, hash] = action.href.split("#");
      expect(["/", "/co-che-san-pham", "/hoi-dap-dang-ky", "/chinh-sach-bao-mat"]).toContain(pathname.split("?")[0]);
      if (hash) expect(ids, `${action.label} → #${hash}`).toContain(hash);
    }
  });
});

describe("quy tắc nội dung", () => {
  const BANNED = [
    /\bGOx\b/,
    /\bKI\b/,
    /glucose oxidase/i,
    /kali iod/i,
    /tinh bột/i,
    /alginat/i,
    /chitosan/i,
    /CaCl/i,
    /polyme/i,
    /\bPVA\b/,
  ];

  it("không nêu tên hóa chất, enzyme hay thành phần trong mã nguồn hiển thị", () => {
    for (const file of sourceFiles(SRC)) {
      const text = readFileSync(file, "utf8");
      for (const re of BANNED) expect(re.test(text), `${path.relative(SRC, file)} chứa ${re}`).toBe(false);
    }
  });

  it("gói bán theo số viên, giá trong câu trả lời khớp với form", () => {
    const answer = entryById("price")!.answer;
    for (const size of PLAN_SIZES) expect(answer).toContain(`${size} viên (${formatVnd(size * SITE.pricePerTablet)})`);
    for (const file of sourceFiles(SRC)) {
      const byMonth = readFileSync(file, "utf8").match(/theo tháng:|mỗi tháng 1 viên|\}\/tháng|số tháng (?:phù hợp|sử dụng[^ ]* và)|(?:months|size)\} tháng/);
      expect(byMonth?.[0], path.relative(SRC, file)).toBeUndefined();
    }
  });

  it("luôn nhấn mạnh không thay thế chẩn đoán", () => {
    const diagnosis = KNOWLEDGE.find((k) => k.id === "diagnosis");
    expect(diagnosis?.answer).toMatch(/tầm soát cảnh báo sớm ban đầu/);
    expect(diagnosis?.answer).toMatch(/^Không\./);
  });
});
