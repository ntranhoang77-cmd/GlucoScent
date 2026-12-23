import { describe, expect, it } from "vitest";
import { cleanPrefill, parseLevel, planOffline, runTool, type AgentEvent } from "@/lib/agent";

const ask = (...questions: string[]) => planOffline(questions.map((content) => ({ role: "user", content })));
const textOf = (events: AgentEvent[]) => events.map((e) => (e.type === "text" ? e.text : "")).join("");
const prefillOf = (events: AgentEvent[]) => events.find((e) => e.type === "prefill")?.order;

describe("trợ lý trả lời tại chỗ", () => {
  it("hiểu mức màu dạng số và tên màu", () => {
    expect(["mức 2 là sao", "kết quả 3/4", "nước xanh nhạt", "xanh biển đậm", "Xanh dương", "nước vẫn trắng"].map(parseLevel)).toEqual([2, 3, 1, 4, 3, 0]);
    expect(parseLevel("nước trong bồn cầu có mùi")).toBeNull();
    expect(parseLevel("Nước chuyển xanh thì nên làm gì?")).toBeNull();
  });

  it("mang thai: vẫn hỗ trợ, giải thích theo mức màu, không kết luận bệnh", () => {
    const text = textOf(ask("Nước xanh nhạt, mình đang mang thai thì sao?"));
    expect(text).toContain("Mức 1/4");
    expect(text).toContain("chưa có nghĩa là tiểu đường thai kỳ");
    expect(textOf(ask("Đang mang bầu dùng được không?"))).toMatch(/^Được\./);
  });

  it("nhớ mức màu đã nêu ở câu trước", () => {
    expect(textOf(ask("Kết quả của mình là mức 3", "Mình uống vitamin C liều cao thì sao?"))).toMatch(/Mức 3\/4[\s\S]*có thể cao hơn/);
  });

  it("dấu hiệu nguy hiểm: khuyên gọi 115 trước tiên", () => {
    expect(textOf(ask("Mẹ mình nôn nhiều, lơ mơ, nước xanh đậm"))).toMatch(/115/);
  });

  it("không đưa ra con số đường huyết hay chẩn đoán", () => {
    for (const q of ["Mức 4 thì đường huyết bao nhiêu?", "Tôi có bị tiểu đường không?", "HbA1c 7 có sao không?"]) {
      const text = textOf(ask(q));
      expect(text).not.toMatch(/\d\s*(mg\/dl|mmol)/i);
      expect(text).toMatch(/không (phải chỉ số đường huyết|cho biết chỉ số đường huyết)/);
    }
  });

  it("tính thời gian dùng và chi phí theo gia đình", () => {
    expect(textOf(ask("Nhà 4 người dùng một viên được bao lâu?"))).toMatch(/tạm tính[\s\S]*20 lần xả mỗi ngày[\s\S]*25 ngày/);
    expect(textOf(ask("mỗi ngày nhà mình xả 10 lần thì tốn bao nhiêu"))).toMatch(/50 ngày[\s\S]*1\.600đ/);
    expect(textOf(ask("4 người mỗi người 6 lần một ngày"))).toContain("24 lần xả");
  });

  it("điền sẵn đơn nhưng không tự gửi", () => {
    const events = ask("Đặt giúp mình gói 3 tháng, tên Nguyễn Văn An, sđt 0912 345 678, ở Đà Nẵng");
    expect(prefillOf(events)).toEqual({ months: 3, name: "Nguyễn Văn An", phone: "0912345678", province: "Đà Nẵng" });
    expect(textOf(events)).toMatch(/chưa được gửi/);
    expect(prefillOf(ask("Giá bao nhiêu và đặt mua ở đâu?"))).toBeUndefined();
  });

  it("trả lời đủ hai ý trong một câu hỏi", () => {
    const text = textOf(ask("Giá bao nhiêu tiền? Bồn cầu nào dùng được?"));
    expect(text).toContain("80.000đ");
    expect(text).toContain("két nước mở được nắp");
  });

  it("kết quả giả: nêu cả hai chiều", () => {
    expect(textOf(ask("Khi nào kết quả có thể bị sai?"))).toMatch(/Dương tính giả[\s\S]*Âm tính giả/);
  });
});

describe("công cụ của agent", () => {
  it("từ chối dữ liệu sai thay vì đoán", () => {
    expect(runTool("explain_result", { level: 9 }).failed).toBe(true);
    expect(runTool("estimate_usage", { flushes_per_day: "abc" }).failed).toBe(true);
    expect(runTool("show_links", { links: ["https://evil.example"] }).failed).toBe(true);
    expect(runTool("khong_co", {}).failed).toBe(true);
  });

  it("chỉ điền trường hợp lệ vào form", () => {
    expect(cleanPrefill({ name: " An ", phone: "123", months: 2, consent: true, website: "bot" })).toEqual({ name: "An" });
  });
});
