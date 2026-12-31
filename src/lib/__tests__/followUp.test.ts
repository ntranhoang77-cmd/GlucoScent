import { describe, expect, it } from "vitest";
import { planAnswer } from "@/lib/agent";
import { entryById } from "@/lib/knowledge";

const NOW = new Date("2026-12-23T03:00:00Z");
const ask = (...questions: string[]) => {
  const turns = questions.flatMap((content, i) => (i ? [{ role: "assistant" as const, content: "…" }] : []).concat([{ role: "user" as const, content }] as never[]));
  const plan = planAnswer(turns, NOW);
  return { ...plan, text: plan.events.map((e) => (e.type === "text" ? e.text : "")).join("") };
};

describe("câu hỏi nối tiếp", () => {
  it.each([
    [["Thủ đô của Pháp là gì?", "còn Đức thì sao?"], /Berlin/],
    [["Thủ đô của Pháp là gì?", "còn Đức thì sao?", "thế còn Nhật Bản?"], /Tokyo/],
    [["Thủ đô của Pháp là gì?", "ở đó dùng tiền gì?"], /euro/i],
    [["Sinh năm 1990 là tuổi con gì?", "còn 1995?"], /Ất Hợi/],
    [["5 dặm bằng bao nhiêu km?", "còn 10 dặm thì sao"], /16,0934/],
    [["2/9 là ngày gì?", "còn 20/11 thì sao?"], /Nhà giáo/],
  ])("%s", (questions, expected) => {
    expect(ask(...(questions as string[])).text).toMatch(expected as RegExp);
  });

  it.each([
    [["Einstein là ai?", "ông ấy sinh năm nào?"], "Einstein sinh năm nào?"],
    [["Dân số Nhật Bản là bao nhiêu?", "còn Hàn Quốc thì sao?"], "Dân số Hàn Quốc là bao nhiêu?"],
    [["Sông Hương nằm ở đâu?", "dài bao nhiêu?"], "Sông Hương dài bao nhiêu?"],
    [["bệnh sởi là gì", "triệu chứng của nó là gì"], "bệnh sởi triệu chứng là gì?"],
  ])("tra cứu %s", (questions, full) => {
    const plan = ask(...(questions as string[]));
    expect(plan.question).toBe(full);
    expect(plan.lookup).toBe(true);
  });

  it("câu về sức khỏe, sản phẩm và câu đủ ý thì giữ nguyên", () => {
    for (const questions of [
      ["Tiểu đường ăn chuối được không?", "còn xoài thì sao?"],
      ["Einstein là ai?", "HbA1c là gì?"],
      ["Thủ đô của Pháp là gì?", "triệu chứng của tiểu đường là gì?"],
      ["GlucoScent giá bao nhiêu?", "dùng được bao lâu?"],
      ["Einstein là ai?", "cao bao nhiêu thì nên đi khám?"],
    ]) {
      expect(ask(...questions).question).toBe(questions[1]);
    }
  });
});

it("nhận ra câu đặt hàng, không nhầm câu hỏi giá hay bài thơ mùa xuân", () => {
  const orders = (content: string) => ask(content).events.some((e) => e.type === "prefill");
  for (const content of ["cho mình đặt 1 viên thử", "lấy 3 gói nhé", "mình muốn mua gói 3 viên", "mình muốn mua gói 3 tháng"]) expect(orders(content), content).toBe(true);
  for (const content of ["mua 6 viên có giảm giá không", "mua 6 tháng có giảm giá không", "viết cho mình bài thơ về mùa xuân", "một viên giá bao nhiêu tiền"]) expect(orders(content), content).toBe(false);
});

describe("trò chuyện nhiều lượt", () => {
  it.each([
    [["tiểu đường là gì", "có chữa khỏi không"], "cure"],
    [["tiểu đường là gì", "ăn uống thế nào"], "food"],
    [["tiểu đường là gì", "ăn uống thế nào", "thế còn tập thể dục"], "exercise"],
    [["nước màu xanh nhạt là sao", "mình đang mang thai", "vậy có cần đi khám không"], "when-doctor"],
    [["có cần đi khám không"], "when-doctor"],
    [["hba1c 6.8 thì sao", "vậy phải làm gì"], "clinic"],
    [["đường huyết 60 có sao không", "nên ăn gì"], "low-sugar"],
    [["hạ đường huyết là gì", "ăn gì"], "low-sugar"],
    [["huyết áp 150/95", "ăn gì"], "blood-pressure"],
    [["huyết áp 150/95", "có nguy hiểm không"], "blood-pressure"],
    [["sản phẩm này là gì", "có an toàn không"], "safety"],
    [["gút là bệnh gì", "kiêng ăn gì"], "gout"],
  ])("%s → %s", (questions, id) => {
    expect(ask(...(questions as string[])).text).toContain(entryById(id as string)!.answer);
  });

  it("bệnh thường gặp thì lấy đúng phần được hỏi", () => {
    const doctor = ask("đau răng thì làm gì", "có cần đi khám không").text;
    expect(doctor).toContain("Đi khám nha sĩ");
    expect(doctor).not.toContain("Súc miệng");
    expect(ask("đau răng thì làm gì", "uống thuốc gì được").text).toMatch(/dược sĩ[^]*không kê thuốc/);
  });

  it("câu trả lời có hoặc không luôn kèm câu hỏi", () => {
    expect(ask("tiểu đường ăn chuối được không").text).toMatch(/^\*\*[^*]+\?\*\*\n/);
  });

  it("nhắn tiếp thông tin thì điền thêm vào đơn", () => {
    const { events, lookup } = ask("cho mình đặt 3 viên", "tên Lê Minh, 0987654321, ở Đà Nẵng");
    expect(events.find((e) => e.type === "prefill")).toMatchObject({ order: { months: 3, name: "Lê Minh", phone: expect.stringContaining("987654321") } });
    expect(lookup).toBe(false);
  });
});
