import { describe, expect, it } from "vitest";
import { planAnswer } from "@/lib/agent";
import { entryById } from "@/lib/knowledge";

const LOW = entryById("low-sugar")!.answer;
const answer = (content: string) => planAnswer([{ role: "user", content }]).events.map((e) => (e.type === "text" ? e.text : "")).join("");

/** Đang hạ đường huyết mà nhận lời khuyên "tránh đồ ngọt", hoặc ngược lại, đều nguy hiểm. */
describe("không nhầm đường huyết thấp với cao", () => {
  it.each([
    "đường huyết hạ thì ăn gì",
    "hiệu là đường huyết hạ thì ăn gì",
    "đường huyết tụt phải làm sao",
    "đường trong máu xuống thấp nên uống gì",
    "mẹ em đường huyết hạ run tay",
    "đường huyết của bố thấp quá",
    "khi hạ đường huyết nên ăn gì",
    "tụt đường ăn gì",
    "bị hạ đường huyết có được uống nước ngọt không",
    "đường xuống thấp quá thì uống gì",
    "ha duong huyet nen an gi",
    "bi tut duong uong gi",
  ])("đang thấp: %s", (question) => {
    expect(answer(question)).toContain(LOW);
  });

  it.each([
    "đường huyết cao ăn gì",
    "đường huyết cao làm sao hạ nhanh",
    "cách hạ đường huyết nhanh",
    "muốn hạ đường huyết thì ăn gì",
    "làm sao cho đường huyết hạ xuống",
    "ăn gì để giảm đường huyết",
    "đường huyết tăng vọt phải làm sao",
    "uống gì để hạ đường huyết",
    "tiểu đường nghĩa là máu có đường hả",
    "khám tiểu đường ở Hà Nội chỗ nào tốt",
    "kham tieu duong o ha noi",
    "tiểu đường có bị tụt cân không",
    "thực phẩm có chỉ số đường huyết thấp",
  ])("đang cao hoặc muốn giảm: %s", (question) => {
    expect(answer(question)).not.toContain(LOW);
  });
});
