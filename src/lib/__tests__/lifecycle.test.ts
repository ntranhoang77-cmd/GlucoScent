import { describe, expect, it } from "vitest";
import { COST_PER_FLUSH, MAX_FLUSHES, STAGES, clampFlushes, remainingShare, stageOf } from "@/lib/lifecycle";
import { PRICE_PER_FLUSH, SITE } from "@/lib/site";

describe("vòng đời viên nén (theo lần xả)", () => {
  it("mỗi viên dùng lên tới 500 lần xả, chỉ 160đ/lần", () => {
    expect(MAX_FLUSHES).toBe(500);
    expect(PRICE_PER_FLUSH).toBe(160);
    expect(COST_PER_FLUSH * MAX_FLUSHES).toBe(SITE.pricePerTablet);
  });

  it("mỗi lần xả thuộc đúng một giai đoạn, phủ kín 0–500", () => {
    for (let n = 0; n <= MAX_FLUSHES; n++) {
      expect(STAGES.filter((s) => n >= s.from && n <= s.to)).toHaveLength(1);
    }
    expect(stageOf(0).id).toBe("start");
    expect(stageOf(250).id).toBe("active");
    expect(stageOf(470).id).toBe("reminder");
    expect(stageOf(MAX_FLUSHES).id).toBe("dissolved");
    expect(stageOf(9999).id).toBe("dissolved");
  });

  it("viên tan đều: phần còn lại giảm tuyến tính", () => {
    expect(remainingShare(0)).toBe(1);
    expect(remainingShare(250)).toBe(0.5);
    expect(remainingShare(MAX_FLUSHES)).toBe(0);
    expect(clampFlushes(-5)).toBe(0);
  });

  it("không còn mốc theo ngày trong nội dung vòng đời", () => {
    for (const s of STAGES) expect(`${s.when} ${s.title} ${s.text}`).not.toMatch(/\d+\s*ngày|tháng/);
  });
});
