import { describe, expect, it } from "vitest";
import { planAnswer } from "@/lib/agent";
import { everyday } from "@/lib/everyday";
import { generalFact } from "@/lib/facts";

const NOW = new Date("2026-12-23T20:30:00Z"); // 3:30 sáng thứ Năm 24/12/2026 ở Việt Nam
const answer = (content: string) => {
  const { events, lookup } = planAnswer([{ role: "user", content }], NOW);
  return { text: events.map((e) => (e.type === "text" ? e.text : "")).join(""), lookup };
};

describe("việc hằng ngày", () => {
  it.each([
    ["còn bao nhiêu ngày nữa đến noel", "còn **1 ngày**"],
    ["20/11 là ngày gì", "Ngày Nhà giáo Việt Nam"],
    ["quốc khánh là ngày nào", "**2/9**"],
    ["ngày mai là thứ mấy", "Thứ Sáu, 25/12/2026"],
    ["2/9/2027 là thứ mấy", "Thứ Năm"],
    ["sinh năm 1990 là tuổi con gì", "Canh Ngọ (ngựa)"],
    ["năm nay là năm con gì", "Bính Ngọ (ngựa)"],
    ["sang năm là năm con gì", "Đinh Mùi (dê)"],
    ["sinh năm 1960 năm nay bao nhiêu tuổi", "**66 tuổi**"],
    ["bây giờ ở Nhật là mấy giờ", "05:30"],
    ["1 inch bằng bao nhiêu cm", "**2,54 cm**"],
    ["5 feet là bao nhiêu mét", "**1,524 m**"],
    ["100 độ F bằng bao nhiêu độ C", "**37,8°C**"],
    ["1 chỉ vàng bằng bao nhiêu gam", "**3,75 g**"],
    ["2 tạ bằng bao nhiêu kg", "**200 kg**"],
    ["1 hecta bằng bao nhiêu m2", "**10.000 m²**"],
  ])("%s", (question, expected) => {
    expect(answer(question).text.toLowerCase()).toContain(expected.toLowerCase());
  });

  it("không nhận nhầm câu về sức khỏe và sản phẩm", () => {
    for (const q of ["huyết áp 140/90 có cao không", "đường huyết 7.2 mmol/L", "uống mấy lít nước mỗi ngày", "nhà 4 người dùng một viên được mấy ngày", "mang thai 28 tuần có cần xét nghiệm không", "cao 1m65 nặng 70kg", "1 viên dùng được bao nhiêu ngày"]) {
      expect(everyday(q, NOW), q).toBeNull();
    }
  });
});

describe("kiến thức phổ thông", () => {
  it.each([
    ["Thủ đô của Pháp là gì?", "**Paris**"],
    ["thu do cua nhat ban la gi", "**Tokyo**"],
    ["thủ đô nước Anh ở đâu", "**London**"],
    ["thủ đô của Úc có phải Sydney không", "**Canberra**"],
    ["Paris là thủ đô của nước nào", "**Pháp**"],
    ["Thái Lan dùng đồng tiền gì", "baht"],
    ["núi cao nhất thế giới là núi nào", "**Everest**"],
    ["đỉnh núi cao nhất Việt Nam", "**Fansipan**"],
    ["nước nào đông dân nhất thế giới", "**Ấn Độ**"],
    ["Đại dương lớn nhất thế giới là gì?", "**Thái Bình Dương**"],
    ["Việt Nam có bao nhiêu tỉnh thành", "**34 tỉnh, thành phố**"],
    ["vì sao bầu trời có màu xanh", "tán xạ"],
    ["Vì sao nước biển mặn?", "muối ở lại"],
    ["con người có bao nhiêu cái xương", "**206 xương**"],
    ["ai phát minh ra bóng đèn", "**Thomas Edison**"],
    ["ai tìm ra insulin", "**Frederick Banting**"],
    ["nhịp tim bình thường là bao nhiêu", "**60–100 nhịp"],
    ["Ai là tác giả Truyện Kiều", "**Nguyễn Du**"],
    ["gọi cấp cứu số mấy", "**115**"],
    ["hệ mặt trời có mấy hành tinh", "**8 hành tinh**"],
  ])("%s", (question, expected) => {
    const { text, lookup } = answer(question);
    expect(text).toContain(expected);
    expect(lookup).toBe(false);
  });

  it("câu gần giống nhưng khác ý thì không trả lời bừa", () => {
    for (const q of ["núi cao nhất châu Phi", "nước đông dân nhất Đông Nam Á", "thủ đô của Wakanda", "ai phát minh ra xe đạp", "tiểu đường ảnh hưởng tới tim thế nào", "nước xanh dương nghĩa là gì", "vì sao nước chuyển xanh"]) {
      expect(generalFact(q), q).toBeNull();
    }
  });
});
