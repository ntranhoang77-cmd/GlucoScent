import { describe, expect, it } from "vitest";
import { combineShots, hexToRgb, readWaterColor, type ColorReading, type RGB } from "@/lib/colorAnalysis";
import { COLOR_SCALE } from "@/lib/site";
import { detectWater } from "@/lib/waterDetect";

type Shot = {
  width: number;
  height: number;
  /** Tâm và bán trục vùng nước theo tỉ lệ ảnh. */
  water: [x: number, y: number, rx: number, ry: number];
  /** Ánh sáng: hệ số từng kênh trong không gian tuyến tính. */
  light: readonly [number, number, number];
  noise: number;
  floor: RGB;
  /** Màu lòng bồn và vành bồn, khi sứ bị ánh sáng nhuộm màu. */
  bowl?: RGB;
  rim?: RGB;
  /** Một đồ vật tròn ở gần bồn: tâm, bán kính theo tỉ lệ ảnh, màu. */
  thing?: { at: [x: number, y: number, r: number]; color: RGB };
};

const lin = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const srgb = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);

/** Ảnh giả lập lòng bồn cầu: sàn nhà, bồn sứ có bóng đổ dần, vùng nước, ánh phản chiếu và nhiễu của máy ảnh. */
function toilet(water: RGB, { width, height, water: [cx, cy, rx, ry], light, noise, floor, bowl = [246, 246, 243], rim = bowl, thing }: Shot) {
  const data = new Uint8ClampedArray(width * height * 4);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x / width - cx;
      const v = y / height - cy;
      const inWater = (u / rx) ** 2 + (v / ry) ** 2;
      const inBowl = (u / 0.44) ** 2 + (v / 0.46) ** 2;
      const onThing = thing && Math.hypot(x / width - thing.at[0], y / height - thing.at[1]) < thing.at[2];
      const base: RGB = onThing ? thing.color : inWater <= 1 ? water : inBowl <= 0.75 ? bowl : inBowl <= 1 ? rim : floor;
      const shade = inBowl <= 1 ? 1 - 0.18 * (1 - inBowl) : 0.8;
      const glare = inWater <= 1 && Math.hypot((u + rx * 0.4) / 0.03, (v + ry * 0.4) / 0.02) < 1;
      const at = (y * width + x) * 4;
      for (let k = 0; k < 3; k++) data[at + k] = glare ? 255 : srgb(lin(base[k]) * shade * light[k]) + random() * noise;
      data[at + 3] = 255;
    }
  }
  return data;
}

const COLOR_WHITE = hexToRgb(COLOR_SCALE[0].hex);
const FLOOR: RGB = [120, 104, 92];
const SHOTS: Record<string, Shot> = {
  "đèn trắng, chụp thẳng": { width: 480, height: 640, water: [0.5, 0.56, 0.2, 0.15], light: [0.9, 0.9, 0.9], noise: 6, floor: FLOOR },
  "đèn vàng, chụp gần hơn": { width: 480, height: 640, water: [0.47, 0.5, 0.28, 0.21], light: [0.92, 0.72, 0.46], noise: 8, floor: FLOOR },
  "thiếu sáng, chụp xa hơn": { width: 640, height: 480, water: [0.56, 0.6, 0.13, 0.15], light: [0.42, 0.42, 0.44], noise: 8, floor: [70, 72, 80] },
  "ánh sáng ngày, lệch khung": { width: 600, height: 600, water: [0.42, 0.62, 0.18, 0.16], light: [0.7, 0.8, 0.95], noise: 6, floor: [150, 150, 146] },
};

function read(water: RGB, shot: Shot): ColorReading | null {
  const data = toilet(water, shot);
  const scan = detectWater(data, shot.width, shot.height);
  return scan && readWaterColor(scan.sample, scan.white);
}

describe("tự quét vùng nước", () => {
  it.each(COLOR_SCALE)("mức $level: chụp lại dưới ánh sáng và khung hình khác vẫn ra cùng mức", ({ hex, level }) => {
    const readings = Object.entries(SHOTS).map(([name, shot]) => {
      const reading = read(hexToRgb(hex), shot);
      expect(reading?.level, name).toBe(level);
      return reading as ColorReading;
    });
    const test = combineShots(readings);
    expect(test).toMatchObject({ level, shots: 4, consistent: true });
  });

  it("cùng một ảnh luôn cho đúng một kết quả", () => {
    const water: RGB = [120, 205, 246];
    const shot = SHOTS["đèn vàng, chụp gần hơn"];
    expect(read(water, shot)).toEqual(read(water, shot));
  });

  it("khoanh đúng vùng nước, không nhầm thảm xanh ở mép ảnh", () => {
    const shot: Shot = { ...SHOTS["đèn trắng, chụp thẳng"], floor: [40, 110, 190] };
    const scan = detectWater(toilet(hexToRgb(COLOR_SCALE[2].hex), shot), shot.width, shot.height);
    expect(scan).not.toBeNull();
    expect(Math.abs((scan?.x ?? 0) / shot.width - 0.5)).toBeLessThan(0.04);
    expect(Math.abs((scan?.y ?? 0) / shot.height - 0.56)).toBeLessThan(0.04);
  });

  it("nước xanh đen, xanh tím than như trong video là mức 4, không bị coi là sắc tím hay ảnh tối", () => {
    for (const water of [[12, 19, 81], [20, 29, 95], [14, 16, 48]] as RGB[]) {
      for (const [name, shot] of Object.entries(SHOTS)) {
        const reading = read(water, shot);
        expect(reading?.level, `${water} ${name}`).toBe(4);
        expect(reading?.notes, `${water} ${name}`).not.toContain("reddish");
      }
      expect(read(water, SHOTS["đèn trắng, chụp thẳng"])?.notes).not.toContain("dark");
    }
  });

  it("sứ bị ánh sáng nhuộm xanh vẫn tách được vùng nước", () => {
    const bowl: RGB = [172, 182, 204];
    const shot: Shot = { ...SHOTS["đèn trắng, chụp thẳng"], light: [1, 1, 1], bowl, rim: [232, 236, 243] };
    // Ánh sáng nhuộm sứ thế nào thì nhuộm nước thế ấy.
    const under = (c: RGB) => c.map((v, k) => srgb((lin(v) * lin(bowl[k])) / lin(COLOR_WHITE[k]))) as unknown as RGB;
    for (const c of COLOR_SCALE.slice(1)) {
      expect(read(under(hexToRgb(c.hex)), shot)?.level, c.name).toBe(c.level);
      // Sứ cạnh nước bị bóng che còn nước thì sáng: không được đọc nhẹ thành nước trong.
      expect(read(hexToRgb(c.hex), shot)?.level, c.name).toBeGreaterThan(0);
    }
    expect(read([12, 19, 81], shot)?.level).toBe(4);
    // Nước trong mà cả lòng bồn ngả xanh: mức 0 hoặc không kết luận, không bao giờ báo có màu.
    expect(read(under(COLOR_WHITE), shot)?.level ?? 0).toBe(0);
  });

  it("nước trong trên sứ hơi ngả xanh, hơi ngả vàng vẫn là mức 0", () => {
    for (const bowl of [[214, 222, 236], [205, 214, 230], [236, 228, 208]] as RGB[]) {
      for (const [name, shot] of Object.entries(SHOTS)) {
        expect(read(bowl, { ...shot, bowl, rim: [244, 245, 246] })?.level, `${bowl} ${name}`).toBe(0);
      }
    }
  });

  it("nước trong mà có đồ vật xanh ở góc ảnh vẫn là mức 0", () => {
    for (const color of [[20, 90, 200], [0, 160, 220]] as RGB[]) {
      const shot: Shot = { ...SHOTS["đèn trắng, chụp thẳng"], thing: { at: [0.13, 0.12, 0.07], color } };
      expect(read(hexToRgb(COLOR_SCALE[0].hex), shot)?.level).toBe(0);
    }
  });

  it("ảnh không phải lòng bồn cầu thì không đoán bừa", () => {
    const flat = (color: RGB) => {
      const data = new Uint8ClampedArray(200 * 200 * 4);
      for (let i = 0; i < data.length; i += 4) data.set([...color, 255], i);
      return data;
    };
    for (const color of [[120, 90, 60], [30, 30, 34], [210, 60, 50]] as RGB[]) expect(detectWater(flat(color), 200, 200)).toBeNull();
  });
});

describe("gộp nhiều ảnh của một lần thử", () => {
  const at = (position: number, confidence: ColorReading["confidence"] = "high"): ColorReading => ({
    level: Math.round(position),
    position,
    distance: 0,
    corrected: [120, 200, 240],
    notes: [],
    confidence,
  });

  it("ảnh sau lệch nhẹ quanh ranh giới thì giữ nguyên mức đã báo", () => {
    expect(combineShots([at(1.45)])?.level).toBe(1);
    expect(combineShots([at(1.45), at(1.65)])?.level).toBe(1);
    expect(combineShots([at(1.45), at(1.65), at(1.6)])).toMatchObject({ level: 1, consistent: true });
  });

  it("một ảnh hỏng không kéo lệch kết quả; các ảnh lệch nhau thì báo rõ", () => {
    expect(combineShots([at(2), at(0, "low"), at(2.1)])?.level).toBe(2);
    expect(combineShots([at(1), at(3)])).toMatchObject({ consistent: false, confidence: "low" });
    expect(combineShots([])).toBeNull();
  });
});
