import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GREETING, KNOWLEDGE, answerOffline, matchQuestion, suggestedActions } from "@/lib/knowledge";

const SRC = path.resolve(__dirname, "../..");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return name === "__tests__" ? [] : sourceFiles(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

describe("answerOffline", () => {
  it.each([
    "Tôi có nên ngừng uống thuốc không?",
    "Chỉ số HbA1c 7.2 có sao không?",
    "Tôi có bị bệnh tiểu đường không?",
    "Đường huyết 180 là cao không",
    "liều insulin bao nhiêu là đủ",
  ])("chuyển câu hỏi y khoa “%s” tới bác sĩ", (q) => {
    expect(matchQuestion(q).kind).toBe("medical");
    expect(answerOffline(q)).toMatch(/không thể đưa ra chẩn đoán/);
    expect(suggestedActions(q)).toEqual([]);
  });

  it("không phân biệt dấu tiếng Việt", () => {
    expect(answerOffline("gia bao nhieu")).toBe(answerOffline("Giá bao nhiêu?"));
    expect(answerOffline("Giá bao nhiêu?")).toMatch(/80\.000đ/);
  });

  it.each([
    ["Dùng như thế nào?", "how-to"],
    ["Một viên dùng được bao lâu?", "duration"],
    ["Nước chuyển xanh thì nên làm gì?", "blue"],
    ["Có thay thế xét nghiệm máu không?", "diagnosis"],
    ["Vì sao cần tránh Vitamin C liều cao?", "accuracy"],
  ])("“%s” khớp mục %s", (q, id) => {
    const match = matchQuestion(q);
    expect(match.kind).toBe("entry");
    expect(match.kind === "entry" && match.entry.id).toBe(id);
  });

  it("chào hỏi và câu hỏi ngoài phạm vi", () => {
    expect(answerOffline("Xin chào")).toBe(GREETING);
    expect(answerOffline("Thời tiết hôm nay thế nào?")).toMatch(/chưa có thông tin/);
    expect(suggestedActions("Thời tiết hôm nay thế nào?")).toHaveLength(1);
    expect(suggestedActions("Thời tiết hôm nay thế nào?", false)).toEqual([]);
  });
});

describe("gợi ý hành động", () => {
  const ids = new Set(
    sourceFiles(SRC).flatMap((file) => [...readFileSync(file, "utf8").matchAll(/\bid="([a-z0-9-]+)"/g)].map((m) => m[1])),
  );

  it("mọi liên kết trỏ tới trang & mục có thật", () => {
    for (const entry of KNOWLEDGE) {
      for (const action of entry.actions ?? []) {
        const [pathname, hash] = action.href.split("#");
        expect(["/co-che-san-pham", "/hoi-dap-dang-ky", "/chinh-sach-bao-mat"]).toContain(pathname.split("?")[0]);
        if (hash) expect(ids, `${entry.id} → #${hash}`).toContain(hash);
      }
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

  it("luôn nhấn mạnh không thay thế chẩn đoán", () => {
    const diagnosis = KNOWLEDGE.find((k) => k.id === "diagnosis");
    expect(diagnosis?.answer).toMatch(/tầm soát cảnh báo sớm ban đầu/);
    expect(diagnosis?.answer).toMatch(/^Không\./);
  });
});
