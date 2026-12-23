import { describe, expect, it } from "vitest";
import { planAnswer } from "@/lib/agent";
import { lookUpTopic } from "@/lib/lookup";

/** Tra Wikipedia thật. Chỉ chạy khi bấm chạy tay trên GitHub Actions (LIVE_LOOKUP=1), không nằm trong bộ kiểm thử thường. */
const CASES: Array<[string, RegExp]> = [
  ["Thủ đô của Pháp là gì?", /Paris/],
  ["thủ đô của nhật bản là gì", /Tokyo|Tōkyō/],
  ["Ai phát minh ra bóng đèn?", /Edison|Swan/],
  ["Núi cao nhất thế giới là núi nào?", /Everest/],
  ["Quang hợp là gì?", /ánh sáng/],
  ["Nguyễn Du là ai?", /Truyện Kiều|nhà thơ/],
  ["Trí tuệ nhân tạo là gì?", /máy/],
  ["blockchain là gì", /khối/],
  ["Einstein là ai?", /vật lý/],
  ["Vịnh Hạ Long nằm ở đâu?", /Quảng Ninh/],
  ["Đại dương lớn nhất thế giới là gì?", /Thái Bình Dương/],
  ["Nước nào đông dân nhất thế giới?", /Ấn Độ|Trung Quốc/],
  ["Cà phê có nguồn gốc từ đâu?", /Ethiopia|châu Phi|cà phê/i],
  ["Chiến dịch Điện Biên Phủ diễn ra năm nào?", /1954/],
  ["Vitamin D là gì?", /vitamin/i],
  ["Bệnh gút là gì?", /khớp|acid uric|axit uric/i],
  ["Messi là ai?", /bóng đá/],
  ["Vì sao bầu trời có màu xanh?", /tán xạ|ánh sáng/],
  ["Con người có bao nhiêu cái xương?", /206|xương/],
  ["Lễ Giáng sinh là ngày nào?", /25 tháng 12/],
];

describe.skipIf(!process.env.LIVE_LOOKUP)("tra Wikipedia thật", () => {
  it("trả lời đúng phần lớn câu hỏi chung", { timeout: 90_000 }, async () => {
    let right = 0;
    let wrong = 0;
    for (const [question, expected] of CASES) {
      const { lookup } = planAnswer([{ role: "user", content: question }]);
      const found = lookup ? await lookUpTopic(question) : null;
      const ok = found ? expected.test(found.text) : false;
      if (ok) right++;
      else if (found) wrong++;
      process.stdout.write(`${ok ? "ĐÚNG" : found ? "SAI " : "BỎ  "} ${question} → ${found ? found.text.replace(/\n+/g, " ").slice(0, 230) : lookup ? "không có" : "không tra"}\n`);
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
    process.stdout.write(`Đúng ${right}/${CASES.length}, sai ${wrong}\n`);
    expect(right).toBeGreaterThan(CASES.length / 2);
  });
});
