import { describe, expect, it } from "vitest";
import { groupTurns, isAction, isSource, reviveMessages } from "@/components/ask/chatStore";
import { toSpeech } from "@/components/ask/useSpeech";

describe("lưu hội thoại trong trình duyệt", () => {
  it("chỉ giữ phần hợp lệ khi đọc lại", () => {
    const saved = [
      { id: "a", role: "user", content: "Chào" },
      {
        id: "b",
        role: "assistant",
        content: "Chào bạn",
        actions: [{ href: "https://evil.example", label: "x" }, { href: "//evil.example", label: "x" }, { href: "/co-che-san-pham", label: "Xem" }],
        sources: [{ href: "javascript:alert(1)", label: "x" }, { href: "https://www.cdc.gov", label: "CDC" }],
        next: ["Câu 1", 2, "Câu 2"],
        reading: { level: 9, position: 1, color: [1, 2, 3] },
      },
      { id: "c", role: "system", content: "x" },
      "rác",
    ];
    const messages = reviveMessages(saved);
    expect(messages).toHaveLength(2);
    expect(messages?.[1]).toMatchObject({ actions: [{ href: "/co-che-san-pham" }], sources: [{ label: "CDC" }], next: ["Câu 1", "Câu 2"], reading: undefined });
    expect(reviveMessages([{ id: "b", role: "assistant", content: "x" }])).toBeNull();
    expect(reviveMessages("rác")).toBeNull();
  });

  it("chỉ nhận liên kết trong trang và nguồn https", () => {
    expect(isAction({ href: "/a", label: "a" })).toBe(true);
    expect(isAction({ href: "//a.example", label: "a" })).toBe(false);
    expect(isSource({ href: "http://a.example", label: "a" })).toBe(false);
  });

  it("gom câu hỏi với các câu trả lời theo sau", () => {
    const m = (id: string, role: "user" | "assistant") => ({ id, role, content: id });
    expect(groupTurns([m("1", "user"), m("2", "assistant"), m("3", "assistant"), m("4", "user")]).map((t) => t.length)).toEqual([3, 1]);
  });
});

describe("đọc thành tiếng", () => {
  it("bỏ dấu định dạng, tách theo câu, giữ số thập phân", () => {
    expect(toSpeech("**HbA1c 6.2%** hơi cao.\n- Vận động 150 phút\n- Bớt nước ngọt!")).toEqual(["HbA1c 6.2% hơi cao.", "Vận động 150 phút.", "Bớt nước ngọt!"]);
    expect(toSpeech("Xem https://a.example nhé")).toEqual(["Xem nhé."]);
    expect(toSpeech("Giá 80.000đ mỗi viên. Đặt nhé?")).toEqual(["Giá 80.000đ mỗi viên.", "Đặt nhé?"]);
    expect(toSpeech("")).toEqual([]);
  });
});
