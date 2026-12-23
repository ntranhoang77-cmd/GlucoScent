import { describe, expect, it } from "vitest";
import { planAnswer } from "@/lib/agent";
import { calculate, crisisReply, smallTalk } from "@/lib/smalltalk";

const NOW = new Date("2026-12-23T13:05:00Z");
const say = (content: string) =>
  planAnswer([{ role: "user", content }], NOW)
    .events.map((e) => (e.type === "text" ? e.text : ""))
    .join("");

describe("trò chuyện thường ngày", () => {
  it("ngày giờ theo giờ Việt Nam", () => {
    expect(say("hôm nay là thứ mấy")).toMatch(/Thứ Tư, 23\/12\/2026/);
    expect(say("mấy giờ rồi")).toMatch(/20:05/);
    expect(say("còn bao nhiêu ngày nữa đến tết")).toMatch(/6\/2\/2027[\s\S]*45 ngày/);
  });

  it("tính nhẩm, không dùng eval", () => {
    expect(calculate("2+3*4")).toBe(14);
    expect(calculate("(1,5+2)*2")).toBe(7);
    expect(calculate("80.000/500")).toBe(160);
    expect(calculate("1/0")).toBeNull();
    expect(calculate("2+")).toBeNull();
    expect(calculate("alert(1)")).toBeNull();
    expect(say("15% của 80000")).toContain("12.000");
    expect(say("125 nhân 4 bằng bao nhiêu")).toContain("500");
  });

  it("chào hỏi, cảm ơn, hỏi trợ lý là ai", () => {
    expect(say("Xin chào")).toMatch(/Trợ lý GlucoScent/);
    expect(say("cảm ơn bạn")).toMatch(/Không có gì/);
    expect(say("bạn là ai")).toMatch(/không phải người thật/);
    expect(say("Chào bạn, dấu hiệu tiểu đường là gì?")).toMatch(/khát/i);
  });

  it("câu hỏi tiếng Anh được trả lời bằng tiếng Anh", () => {
    expect(say("what is diabetes")).toMatch(/blood sugar/);
    expect(say("how much is it")).toMatch(/80,000 VND/);
  });

  it("phân biệt nói quá với ý định tự hại", () => {
    expect(crisisReply("mình không muốn sống nữa")).toMatch(/115/);
    expect(crisisReply("mệt muốn chết luôn")).toBeNull();
    expect(smallTalk("Dấu hiệu tiểu đường là gì?", NOW)).toBeNull();
  });
});
