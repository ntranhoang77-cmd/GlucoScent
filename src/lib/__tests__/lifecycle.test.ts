import { describe, expect, it } from "vitest";
import { COST_PER_DAY, CYCLE_DAYS, STAGES, flushRange, stageOf } from "@/lib/lifecycle";

describe("vòng đời 30 ngày", () => {
  it("ước tính số lần xả khớp 400–500 lần cho cả chu kỳ", () => {
    expect(flushRange(0)).toEqual({ min: 0, max: 0 });
    expect(flushRange(CYCLE_DAYS)).toEqual({ min: 400, max: 500 });
    expect(flushRange(15)).toEqual({ min: 200, max: 250 });
    expect(flushRange(99)).toEqual(flushRange(CYCLE_DAYS));
  });

  it("mỗi ngày thuộc đúng một giai đoạn, phủ kín 0–30", () => {
    for (let day = 0; day <= CYCLE_DAYS; day++) {
      expect(STAGES.filter((s) => day >= s.from && day <= s.to)).toHaveLength(1);
    }
    expect(stageOf(0).id).toBe("start");
    expect(stageOf(28).id).toBe("reminder");
    expect(stageOf(30).id).toBe("dissolved");
  });

  it("chi phí trung bình mỗi ngày từ giá ~80.000đ/tháng", () => {
    expect(COST_PER_DAY).toBe(2700);
  });
});
