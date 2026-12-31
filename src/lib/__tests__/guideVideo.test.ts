import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { entryById } from "@/lib/knowledge";
import { CHAPTERS, GUIDE_VIDEO, chapterAt, chapterProgress } from "@/lib/guideVideo";
import { FALSE_POSITIVES, LEVEL_GUIDES, SAFETY, adviceText } from "@/lib/medical";

const file = (url: string) => path.resolve(__dirname, "../../../public", url.slice(1));

describe("video hướng dẫn", () => {
  it("đủ tệp và đủ nhẹ để tự chạy", () => {
    for (const url of [GUIDE_VIDEO.webm, GUIDE_VIDEO.mp4, GUIDE_VIDEO.poster, GUIDE_VIDEO.posterSmall]) {
      expect(existsSync(file(url)), url).toBe(true);
    }
    expect(statSync(file(GUIDE_VIDEO.webm)).size).toBeLessThan(3_000_000);
    expect(statSync(file(GUIDE_VIDEO.mp4)).size).toBeLessThan(4_500_000);
    expect(statSync(file(GUIDE_VIDEO.posterSmall)).size).toBeLessThan(30_000);
  });

  it("các đoạn nối tiếp nhau trong thời lượng video", () => {
    const starts = CHAPTERS.map((c) => c.at);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    expect(starts.at(-1)).toBeLessThan(GUIDE_VIDEO.seconds);
    expect(CHAPTERS.filter((c) => c.step).map((c) => c.step)).toEqual([1, 2, 3, 4]);
  });

  it("biết đang phát tới đoạn nào", () => {
    expect(chapterAt(0)).toBe(-1);
    CHAPTERS.forEach((c, i) => {
      expect(chapterAt(c.at)).toBe(i);
      expect(chapterProgress(i, c.at)).toBe(0);
    });
    expect(chapterProgress(0, 60)).toBe(1);
    expect(chapterProgress(CHAPTERS.length - 1, GUIDE_VIDEO.seconds)).toBe(1);
    expect(chapterProgress(3, 5)).toBe(0);
  });
});

describe("chữ trên web khớp với video", () => {
  const drug = /không dùng[^.]*GlucoScent|không dùng GlucoScent/i;

  it("không dùng khi đang uống thuốc nhóm SGLT2", () => {
    expect(FALSE_POSITIVES.some((c) => c.title.includes("SGLT2") && c.own)).toBe(true);
    for (const level of [0, 1, 4]) expect(adviceText(level, ["sugarDrug"])).toMatch(drug);
    expect(entryById("already")!.answer.replace(/\*\*/g, "")).toMatch(drug);
    expect(entryById("medicines")!.answer.replace(/\*\*/g, "")).toMatch(drug);
  });

  it("đổi màu 3 ngày liên tiếp thì đến cơ sở y tế; màu đậm thì không đợi", () => {
    expect(LEVEL_GUIDES[1].steps.join(" ")).toMatch(/3 ngày liên tiếp[^.]*cơ sở y tế/);
    expect(LEVEL_GUIDES[2].steps.join(" ")).toMatch(/Không đợi đủ 3 ngày/);
    for (const id of ["blue", "when-doctor", "photo"]) expect(entryById(id)!.answer, id).toMatch(/3 ngày liên tiếp/);
  });

  it("nuốt phải thì đi khám ngay", () => {
    expect(SAFETY[0].text).toMatch(/Không nuốt\..*đi khám ngay/);
    expect(entryById("safety")!.answer).toMatch(/nuốt viên: đi khám ngay/);
  });

  it("2 trong 1 là làm sạch bồn cầu và tầm soát", () => {
    expect(entryById("what")!.answer).toMatch(/làm sạch bồn cầu.*tầm soát sớm/);
  });
});
