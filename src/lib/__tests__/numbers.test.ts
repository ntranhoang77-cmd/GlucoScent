import { describe, expect, it } from "vitest";
import { explainNumbers } from "@/lib/health/numbers";

const read = (q: string) => explainNumbers(q)?.text ?? null;

describe("đọc chỉ số người dùng đưa", () => {
  it.each([
    // HbA1c
    ["HbA1c 5,4%", /bình thường/],
    ["a1c 6.2", /khoảng tiền tiểu đường[\s\S]*131 mg\/dL/],
    ["HbA1c 7 có sao không?", /tới ngưỡng tiểu đường/],
    ["mình bị tiểu đường, hba1c 6.8", /đạt mục tiêu/],
    ["mình bị tiểu đường, hba1c 9.5", /cao hơn mục tiêu[\s\S]*vài ngày tới/],
    ["hba1c 53 mmol/mol", /HbA1c 7,0%/],
    // Đường huyết lúc đói
    ["Đường huyết lúc đói 92", /bình thường/],
    ["Đường huyết lúc đói 110 có cao không?", /110 mg\/dL \(6,1 mmol\/L\) lúc đói[\s\S]*khoảng tiền tiểu đường/],
    ["duong huyet doi 130", /tới ngưỡng tiểu đường/],
    ["đường huyết đói 7 chấm 2 có sao không", /130 mg\/dL \(7,2 mmol\/L\) lúc đói/],
    ["sáng ngủ dậy đo 6,5 mmol/l", /tiền tiểu đường/],
    // Sau ăn
    ["đường huyết sau ăn 2 tiếng 130", /bình thường/],
    ["đường huyết sau ăn 160", /cao hơn bình thường/],
    ["sau ăn 12 mmol/l", /cao rõ/],
    // Không nói lúc đo
    ["đường huyết 180 là cao không", /tùy lúc đo[\s\S]*lúc đói hay sau ăn\?/],
    ["đường huyết 95", /dù đo lúc đói hay sau ăn/],
    ["đường huyết 230 có sao không", /vượt ngưỡng 200/],
    // Hai số trong một câu
    ["đường huyết trước ăn 6.5 sau ăn 9.2", /lúc đói[\s\S]*sau ăn/],
  ])("%s", (q, expected) => {
    expect(read(q)).toMatch(expected);
  });

  it("quá thấp hoặc quá cao: nói việc cần làm ngay, có 115", () => {
    for (const q of ["đường huyết 45", "đường huyết 3.2 mmol/l", "đường huyết 350 mg/dl", "đường huyết 20 chấm", "đường huyết lên 20 chấm rồi"]) expect(read(q), q).toMatch(/115/);
    expect(read("đường huyết 45")).toMatch(/rất thấp/);
    expect(read("đường huyết 20 chấm")).toMatch(/360 mg\/dL \(20,0 mmol\/L\)[\s\S]*rất cao/);
  });

  it("người đang điều trị: so với mục tiêu theo lúc đo, không khuyên đổi thuốc", () => {
    expect(read("mình đang bị tiểu đường, đường huyết đói 8 có ổn không")).toMatch(/cao hơn mục tiêu[\s\S]*đừng tự tăng thuốc/);
    expect(read("mình bị tiểu đường, đường huyết đói 6.5")).toMatch(/nằm trong mục tiêu/);
    expect(read("mình bị tiểu đường, sau ăn 150 mg/dl")).toMatch(/nằm trong mục tiêu/);
  });

  it("mang thai: dùng ngưỡng riêng", () => {
    expect(read("đường huyết đói 5,1 có bầu")).toMatch(/nghi ngờ tiểu đường thai kỳ[\s\S]*bác sĩ sản khoa/);
    expect(read("mang thai đường huyết đói 80")).toMatch(/chưa vượt ngưỡng/);
  });

  it("trẻ em: khuyên khám nhi", () => {
    expect(read("bé 7 tuổi đường huyết đói 130")).toMatch(/khám nhi/);
  });

  it("huyết áp, BMI, vòng eo", () => {
    expect(read("huyết áp 120/80")).toMatch(/trong mức bình thường/);
    expect(read("huyết áp 135 trên 86")).toMatch(/hơi cao/);
    expect(read("huyết áp 140/90 có cao không")).toMatch(/tới ngưỡng tăng huyết áp/);
    expect(read("mình bị tiểu đường, huyết áp 134/82")).toMatch(/130\/80/);
    expect(read("huyết áp 190/110 đau đầu")).toMatch(/115/);
    expect(read("Cao 1m65 nặng 70kg có thừa cân không?")).toMatch(/BMI 25,7/);
    expect(read("cao 170cm nặng 50 kg")).toMatch(/thiếu cân/);
    expect(read("vòng eo 95cm nam")).toMatch(/vượt ngưỡng/);
    expect(read("vòng eo 75 nữ")).toMatch(/trong mức/);
  });

  it("đổi đơn vị", () => {
    expect(read("180 mg/dl bằng bao nhiêu mmol")).toMatch(/10,0 mmol\/L/);
    expect(read("7 mmol/l đổi ra mg/dl")).toMatch(/126 mg\/dL/);
  });

  it.each([
    "ăn 2 quả chuối được không",
    "Nhà 4 người dùng một viên được bao lâu?",
    "Đặt giúp mình gói 3 tháng, sđt 0912 345 678",
    "tiểu đường type 2 là gì",
    "mức 3 là sao",
    "kết quả 3/4",
    "mình 45 tuổi có nguy cơ không",
    "nhịn ăn 8 tiếng trước khi xét nghiệm",
    "tiểu đường ăn 1 chén cơm được không",
    "hba1c bao nhiêu là bình thường",
    "đường huyết bao nhiêu thì nguy hiểm",
    "uống 2 lít nước mỗi ngày",
    "1 viên giá 80 nghìn",
    "xin chào",
  ])("không nhận nhầm số trong “%s”", (q) => {
    expect(read(q)).toBeNull();
  });

  it("không bao giờ khuyên liều thuốc", () => {
    for (const q of ["đường huyết 280", "mình bị tiểu đường đường huyết 260", "hba1c 10"]) expect(read(q)).not.toMatch(/tăng liều|thêm liều|uống thêm \d|đơn vị insulin/i);
  });
});
