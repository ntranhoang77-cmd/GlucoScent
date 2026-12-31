import { describe, expect, it } from "vitest";
import { parseLevel, planAnswer, planOffline, referencesFor, runTool, type AgentEvent } from "@/lib/agent";
import { cleanPrefill } from "@/lib/orderPrefill";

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
    expect(textOf(ask("Đang mang bầu dùng được không?"))).toMatch(/\nĐược\./);
  });

  it("nhớ mức màu đã nêu ở câu trước", () => {
    expect(textOf(ask("Kết quả của mình là mức 3", "Mình uống vitamin C liều cao thì sao?"))).toMatch(/Mức 3\/4[\s\S]*có thể cao hơn/);
  });

  it("dấu hiệu nguy hiểm: khuyên gọi 115 trước tiên", () => {
    expect(textOf(ask("Mẹ mình nôn nhiều, lơ mơ, nước xanh đậm"))).toMatch(/115/);
  });

  it("màu nước không bao giờ đổi ra con số đường huyết", () => {
    for (const q of ["Mức 4 thì đường huyết bao nhiêu?", "nước xanh biển đậm là bao nhiêu mmol", "Màu nước có cho biết chỉ số đường huyết không?"]) {
      const text = textOf(ask(q));
      expect(text, q).not.toMatch(/\d\s*(mg\/dl|mmol)/i);
      expect(text, q).toMatch(/không (phải chỉ số đường huyết|cho biết chỉ số đường huyết)/);
    }
  });

  it("không kết luận bệnh, chỉ đường tới xét nghiệm", () => {
    expect(textOf(ask("Tôi có bị tiểu đường không?"))).toMatch(/xét nghiệm máu[\s\S]*không thể kết luận/);
    const events = ask("HbA1c 7 có sao không?");
    expect(textOf(events)).toMatch(/không phải chẩn đoán/);
    expect(events.some((e) => e.type === "sources")).toBe(true);
  });

  it("câu hỏi về bệnh: trả lời kèm nguồn và gợi ý hỏi tiếp", () => {
    const events = ask("Dấu hiệu của bệnh tiểu đường là gì?");
    expect(textOf(events)).toMatch(/khát/i);
    expect(events.find((e) => e.type === "sources")).toBeTruthy();
    expect(events.find((e) => e.type === "suggest")).toBeTruthy();
  });

  it("câu nối tiếp hiểu theo câu trước", () => {
    expect(textOf(ask("Người tiểu đường ăn chuối được không?", "còn xoài thì sao"))).toMatch(/trái cây/i);
  });

  it("câu hỏi chung ngoài kho kiến thức thì tra cứu, câu về bệnh thì không", () => {
    const lookup = (content: string) => planAnswer([{ role: "user", content }]).lookup;
    expect(lookup("Quang hợp là gì?")).toBe(true);
    expect(lookup("Dấu hiệu của bệnh tiểu đường là gì?")).toBe(false);
    expect(lookup("GlucoScent xyz abc")).toBe(false);
  });

  it("có ý định tự làm hại bản thân: đáp lại trước mọi thứ khác", () => {
    expect(textOf(ask("tiểu đường làm mình muốn chết cho xong"))).toMatch(/115[\s\S]*Ngày Mai/);
    expect(textOf(ask("đói muốn chết mà đường huyết cao"))).not.toMatch(/Ngày Mai/);
  });

  it("tính thời gian dùng và chi phí theo gia đình", () => {
    expect(textOf(ask("Nhà 4 người dùng một viên được bao lâu?"))).toMatch(/tạm tính[\s\S]*20 lần xả mỗi ngày[\s\S]*25 ngày/);
    expect(textOf(ask("mỗi ngày nhà mình xả 10 lần thì tốn bao nhiêu"))).toMatch(/50 ngày[\s\S]*1\.600đ/);
    expect(textOf(ask("4 người mỗi người 6 lần một ngày"))).toContain("24 lần xả");
  });

  it("điền sẵn đơn nhưng không tự gửi", () => {
    const events = ask("Đặt giúp mình gói 3 viên, tên Nguyễn Văn An, sđt 0912 345 678, ở Đà Nẵng");
    expect(prefillOf(events)).toEqual({ months: 3, name: "Nguyễn Văn An", phone: "0912345678", province: "Đà Nẵng" });
    expect(textOf(events)).toMatch(/gói 3 viên \(240\.000đ\)[\s\S]*chưa được gửi/i);
    expect(prefillOf(ask("Giá bao nhiêu và đặt mua ở đâu?"))).toBeUndefined();
  });

  it("gói tính theo số viên: nói rõ khi khách nhắn theo tháng hoặc số viên không có gói", () => {
    const byMonth = ask("Đặt giúp mình gói 3 tháng");
    expect(prefillOf(byMonth)).toEqual({ months: 3 });
    expect(textOf(byMonth)).toMatch(/không theo tháng[\s\S]*gói 3 viên \(240\.000đ\)/i);

    for (const text of ["cho mình đặt 2 viên", "đặt hai viên nhé", "mua cho mẹ 10 viên"]) {
      const events = ask(text);
      expect(prefillOf(events), text).toEqual({});
      expect(textOf(events), text).toContain("gói 1, 3 và 6 viên");
    }
    expect(prefillOf(ask("lấy cho mình 6 viên, sđt 0912 345 678, ở Huế"))).toEqual({ months: 6, phone: "0912345678", province: "Huế" });
    expect(textOf(ask("cho mình đặt ba viên"))).toMatch(/^Mình đã điền sẵn[\s\S]*gói 3 viên/i);
  });

  it("hỏi cần mấy viên thì trả lời, không tự soạn đơn", () => {
    for (const text of ["mua 3 tháng cần mấy viên", "6 tháng cần bao nhiêu viên", "dùng 3 tháng thì mua mấy viên"]) {
      const events = ask(text);
      expect(prefillOf(events), text).toBeUndefined();
      expect(textOf(events), text).toContain("tùy số lần xả");
    }
    expect(prefillOf(ask("mua cho mẹ nằm viện dùng được không"))).toBeUndefined();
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

  it("đọc chỉ số người dùng đưa, từ chối khi không có chỉ số", () => {
    expect(runTool("explain_numbers", { statement: "HbA1c 6,2" }).text).toContain("tiền tiểu đường");
    expect(runTool("explain_numbers", { statement: "xin chào" }).failed).toBe(true);
  });

  it("tài liệu cho mô hình AI có nội dung và nguồn", () => {
    const { context, sources, next } = referencesFor("Tiền tiểu đường có trở lại bình thường được không?");
    expect(context).toMatch(/tiền tiểu đường/i);
    expect(sources.length).toBeGreaterThan(0);
    expect(next.length).toBeGreaterThan(0);
    expect(referencesFor("Viết giúp mình lời chúc sinh nhật").context).toBe("");
  });

  it("chỉ điền trường hợp lệ vào form", () => {
    expect(cleanPrefill({ name: " An ", phone: "123", months: 2, consent: true, website: "bot" })).toEqual({ name: "An" });
  });
});
