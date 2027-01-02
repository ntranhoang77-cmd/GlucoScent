import { describe, expect, it } from "vitest";
import {
  combineShots,
  describeTest,
  estimateWhite,
  hexToRgb,
  matchScale,
  readWaterColor,
  rgbToLab,
  sampleRegion,
  type RGB,
  type RegionSample,
} from "@/lib/colorAnalysis";
import { COLOR_SCALE } from "@/lib/site";

const lin = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const srgb = (v: number) =>
  Math.round(Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)) * 255);
/** Mô phỏng ánh đèn / phơi sáng: nhân từng kênh trong không gian tuyến tính. */
const underLight = (rgb: RGB, gain: readonly [number, number, number]): RGB => [
  srgb(lin(rgb[0]) * gain[0]),
  srgb(lin(rgb[1]) * gain[1]),
  srgb(lin(rgb[2]) * gain[2]),
];

function image(width: number, height: number, paint: (x: number, y: number) => RGB) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b] = paint(x, y);
      const i = (y * width + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  return data;
}

const sample = (color: RGB): RegionSample => ({ color, used: 400, total: 400, glare: 0, spread: 2 });
const SCALE_WHITE = hexToRgb(COLOR_SCALE[0].hex);

describe("đọc màu nước từ ảnh", () => {
  it("chuyển đổi sang CIELAB đúng chuẩn", () => {
    const [L, a, b] = rgbToLab([255, 255, 255]);
    expect(L).toBeCloseTo(100, 1);
    expect(Math.abs(a)).toBeLessThan(0.5);
    expect(Math.abs(b)).toBeLessThan(0.5);
    expect(rgbToLab([0, 0, 0])[0]).toBeCloseTo(0, 5);
  });

  it("mỗi màu của thang khớp đúng mức của nó", () => {
    for (const c of COLOR_SCALE) {
      const m = matchScale(rgbToLab(hexToRgb(c.hex)));
      expect(Math.round(m.position)).toBe(c.level);
      expect(m.distance).toBeLessThan(0.01);
    }
  });

  it("cân bằng trắng theo sứ trắng bù được ánh đèn vàng", () => {
    const warm = [1, 0.82, 0.55] as const;
    const ceramic = underLight(SCALE_WHITE, warm);
    for (const c of COLOR_SCALE) {
      const reading = readWaterColor(sample(underLight(hexToRgb(c.hex), warm)), ceramic);
      expect(reading.level).toBe(c.level);
    }
  });

  it("nước trong bị bóng đổ vẫn đọc là mức 0", () => {
    const shaded = underLight(SCALE_WHITE, [0.45, 0.45, 0.45]);
    expect(readWaterColor(sample(shaded), SCALE_WHITE).level).toBe(0);
  });

  it("nước hơi vàng là mức 0 kèm ghi chú; sắc đỏ/tím bị cảnh báo nhiễu màu", () => {
    const yellow = readWaterColor(sample([246, 236, 190]), SCALE_WHITE);
    expect(yellow.level).toBe(0);
    expect(yellow.notes).toContain("yellow");

    for (const color of [[214, 90, 160], [150, 20, 90], [120, 40, 160]] as RGB[]) {
      const reddish = readWaterColor(sample(color), SCALE_WHITE);
      expect(reddish.notes, String(color)).toContain("reddish");
      expect(reddish.confidence, String(color)).toBe("low");
    }
  });

  it("chạm tay vào nước xanh đen cũng ra mức 4, không báo nhiễu màu", () => {
    const reading = readWaterColor(sample([12, 19, 81]), [236, 240, 248]);
    expect(reading.position).toBe(4);
    expect(reading.notes).toEqual([]);
    expect(reading.confidence).not.toBe("low");
  });

  it("không có sứ trắng để cân bằng thì hạ độ tin cậy", () => {
    const reading = readWaterColor(sample(hexToRgb(COLOR_SCALE[2].hex)), null);
    expect(reading.level).toBe(2);
    expect(reading.notes).toContain("noWhite");
    expect(reading.confidence).not.toBe("high");
  });

  it("lấy màu vùng chạm bỏ qua điểm lóa sáng", () => {
    const blue = hexToRgb(COLOR_SCALE[2].hex);
    const data = image(40, 40, (x, y) => ((x + y) % 5 === 0 ? [255, 255, 255] : blue));
    const s = sampleRegion(data, 40, 40, 20, 20, 10);
    expect(s?.color).toEqual(blue);
    expect(s?.glare).toBeGreaterThan(0.1);
    expect(sampleRegion(data, 40, 40, -50, -50, 5)).toBeNull();
  });

  it("tự dò sứ trắng mà không nhầm nước xanh nhạt", () => {
    const ceramic: RGB = [236, 232, 225];
    const lightBlue = hexToRgb(COLOR_SCALE[1].hex);
    const data = image(200, 200, (x, y) => (Math.hypot(x - 100, y - 110) < 70 ? lightBlue : ceramic));
    const white = estimateWhite(data, 200, 200);
    expect(white).toEqual(ceramic);
    const region = sampleRegion(data, 200, 200, 100, 110, 8);
    expect(region && readWaterColor(region, white).level).toBe(1);
    // Ảnh toàn màu xanh (không có sứ trắng) → không đoán bừa.
    expect(estimateWhite(image(80, 80, () => lightBlue), 80, 80)).toBeNull();
  });

  it("câu trả lời không bao giờ đưa ra con số đường huyết", () => {
    for (const c of COLOR_SCALE) {
      const test = combineShots([readWaterColor(sample(hexToRgb(c.hex)), SCALE_WHITE)]);
      const text = test ? describeTest(test, ["pregnant", "symptoms"]) : "";
      expect(text).not.toMatch(/mg\s*\/\s*dl|mmol|\d+\s*%/i);
      expect(text).toContain("tầm soát cảnh báo sớm ban đầu");
      expect(text).toContain(c.name);
      if (c.level > 0) expect(text).toContain("không phải chỉ số đường huyết");
    }
  });
});
