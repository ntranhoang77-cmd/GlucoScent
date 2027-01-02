import { adviceText, type SituationId } from "./medical";
import { COLOR_SCALE } from "./site";

/**
 * Đọc màu nước từ ảnh chụp lòng bồn cầu — chạy hoàn toàn trên trình duyệt, ảnh không rời thiết bị.
 *
 * 1. Lấy màu trung vị của vùng nước (tự quét ở waterDetect.ts hoặc người dùng chạm), bỏ điểm lóa sáng và quá tối.
 * 2. Cân bằng trắng theo phần sứ trắng của bồn cầu (tự dò hoặc người dùng chạm) để bớt lệch do đèn và camera.
 * 3. So với thang 5 mức trong không gian màu CIELAB: chiếu lên đường nối các mức màu → vị trí trên thang.
 *
 * Kết quả chỉ là MỨC MÀU tham khảo trên thang (tầm soát cảnh báo sớm ban đầu).
 * Màu nước không cho biết chỉ số đường huyết, nên module này không bao giờ ước tính con số đường huyết.
 */

export type RGB = readonly [number, number, number];
export type Lab = readonly [number, number, number];

export function hexToRgb(hex: string): RGB {
  const v = Number.parseInt(hex.replace("#", ""), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

export const rgbToCss = ([r, g, b]: RGB) => `rgb(${r} ${g} ${b})`;

const toLinear = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

const toSrgb = (v: number) => {
  const c = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, c)) * 255);
};

const labF = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);

/** sRGB (0–255) → CIELAB (chuẩn trắng D65). */
export function rgbToLab(rgb: RGB): Lab {
  const r = toLinear(rgb[0]);
  const g = toLinear(rgb[1]);
  const b = toLinear(rgb[2]);
  const x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883;
  const fx = labF(x);
  const fy = labF(y);
  const fz = labF(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

/** Góc màu 0–360 (đỏ 0, lục 120, lam 240, tím 300). Màu gần như xám → null. */
function hue([r, g, b]: RGB): number | null {
  const max = Math.max(r, g, b);
  const span = max - Math.min(r, g, b);
  if (span < 4) return null;
  const sixth = max === r ? (g - b) / span : max === g ? 2 + (b - r) / span : 4 + (r - g) / span;
  return (sixth * 60 + 360) % 360;
}

/**
 * Sắc xanh, tính cả xanh tím than và xanh đen (màu nước khi dấu hiệu rõ nhất).
 * Phải xét bằng góc màu: trong không gian Lab, xanh đen có a* dương giống hệt sắc đỏ, sắc tím.
 */
export function isBlueHue(rgb: RGB) {
  const h = hue(rgb);
  return h !== null && h > 165 && h < 264;
}

/** Màu trắng của thang (mức 0): nước trong trên nền sứ trắng. */
export const SCALE_WHITE = hexToRgb(COLOR_SCALE[0].hex);

/** Cân bằng trắng: nhân từng kênh (tuyến tính) sao cho màu sứ trắng trong ảnh trở về màu trắng của thang. */
export function whiteBalance(color: RGB, white: RGB, target: RGB = SCALE_WHITE): RGB {
  const channel = (i: 0 | 1 | 2) =>
    toSrgb((toLinear(color[i]) * toLinear(target[i])) / Math.max(toLinear(white[i]), 1e-4));
  return [channel(0), channel(1), channel(2)];
}

/**
 * Độ sáng (L*) bị giảm trọng số khi so màu: bóng đổ trong lòng bồn làm nước trông tối hơn
 * nhưng không làm đổi sắc độ. Sắc xanh (a*, b*) mới là tín hiệu chính.
 */
const L_WEIGHT = 0.5;
const weighted = (lab: Lab): Lab => [lab[0] * L_WEIGHT, lab[1], lab[2]];
const SCALE_POINTS = COLOR_SCALE.map((c) => weighted(rgbToLab(hexToRgb(c.hex))));
export const MAX_LEVEL = COLOR_SCALE.length - 1;
/** Độ sáng của màu đậm nhất trên thang. */
const DARKEST = rgbToLab(hexToRgb(COLOR_SCALE[MAX_LEVEL].hex))[0];

export type ScaleMatch = {
  /** Vị trí liên tục trên thang, 0 (trắng/trong) → 4 (xanh biển đậm). */
  position: number;
  /** Khoảng cách tới thang (càng nhỏ càng khớp). */
  distance: number;
};

/** Chiếu màu lên đường gấp khúc nối 5 mức màu của thang (trong không gian Lab có trọng số). */
export function matchScale(lab: Lab): ScaleMatch {
  const p = weighted(lab);
  let best: ScaleMatch = { position: 0, distance: Number.POSITIVE_INFINITY };
  for (let i = 0; i < SCALE_POINTS.length - 1; i++) {
    const a = SCALE_POINTS[i];
    const b = SCALE_POINTS[i + 1];
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
    const len2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
    const u = Math.min(1, Math.max(0, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / len2));
    const distance = Math.hypot(ap[0] - u * ab[0], ap[1] - u * ab[1], ap[2] - u * ab[2]);
    if (distance < best.distance) best = { position: i + u, distance };
  }
  return best;
}

export const median = (values: number[]) => {
  if (!values.length) return 0;
  const sorted = [...values].sort((x, y) => x - y);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

export type RegionSample = {
  /** Màu trung vị của vùng (sRGB). */
  color: RGB;
  /** Số điểm ảnh được dùng / tổng số điểm ảnh trong vùng. */
  used: number;
  total: number;
  /** Tỉ lệ điểm lóa sáng bị loại (0–1). */
  glare: number;
  /** Độ không đồng đều: chênh lệch màu (ΔE) trung vị so với màu trung vị. */
  spread: number;
};

export type PixelBox = { x0: number; y0: number; x1: number; y1: number };

/** Số điểm ảnh tối đa đem tính cho một vùng (vùng lớn được lấy mẫu thưa, đều và cố định). */
const MAX_SAMPLES = 40_000;

/** Màu trung vị của các điểm ảnh trong khung `box` thỏa `inside` (dữ liệu RGBA). */
export function samplePixels(
  data: ArrayLike<number>,
  width: number,
  height: number,
  box: PixelBox,
  inside: (x: number, y: number) => boolean,
): RegionSample | null {
  const x0 = Math.max(0, Math.floor(box.x0));
  const y0 = Math.max(0, Math.floor(box.y0));
  const x1 = Math.min(width - 1, Math.ceil(box.x1));
  const y1 = Math.min(height - 1, Math.ceil(box.y1));
  const step = Math.max(1, Math.floor(Math.sqrt((Math.max(0, x1 - x0 + 1) * Math.max(0, y1 - y0 + 1)) / MAX_SAMPLES)));
  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];
  let total = 0;
  let glare = 0;
  for (let y = y0; y <= y1; y += step) {
    for (let x = x0; x <= x1; x += step) {
      if (!inside(x, y)) continue;
      total++;
      const i = (y * width + x) * 4;
      const R = data[i];
      const G = data[i + 1];
      const B = data[i + 2];
      const max = Math.max(R, G, B);
      if (max >= 250 && Math.min(R, G, B) >= 228) {
        glare++; // ánh phản chiếu / cháy sáng
        continue;
      }
      if (max < 10) continue; // quá tối, không còn thông tin màu
      rs.push(R);
      gs.push(G);
      bs.push(B);
    }
  }
  if (!total || !rs.length) return total ? { color: [255, 255, 255], used: 0, total, glare: glare / total, spread: 0 } : null;

  const color: RGB = [Math.round(median(rs)), Math.round(median(gs)), Math.round(median(bs))];
  const center = rgbToLab(color);
  const stride = Math.max(1, Math.floor(rs.length / 600));
  const deltas: number[] = [];
  for (let k = 0; k < rs.length; k += stride) {
    const lab = rgbToLab([rs[k], gs[k], bs[k]]);
    deltas.push(Math.hypot(lab[0] - center[0], lab[1] - center[1], lab[2] - center[2]));
  }
  return { color, used: rs.length, total, glare: glare / total, spread: median(deltas) };
}

/** Màu trung vị trong hình tròn bán kính `radius` quanh (cx, cy). */
export function sampleRegion(
  data: ArrayLike<number>,
  width: number,
  height: number,
  cx: number,
  cy: number,
  radius: number,
): RegionSample | null {
  const r = Math.max(1, radius);
  const box = { x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r };
  return samplePixels(data, width, height, box, (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r);
}

/**
 * Tự dò màu sứ trắng: những điểm sáng nhất, gần như không màu (hoặc hơi ấm do đèn vàng) trong ảnh.
 * Bỏ qua điểm ngả xanh để không nhầm nước xanh nhạt là sứ trắng. Không tìm được → null.
 */
export function estimateWhite(data: ArrayLike<number>, width: number, height: number): RGB | null {
  const step = Math.max(1, Math.floor(Math.sqrt((width * height) / 40_000)));
  const candidates: Array<[number, number, number, number]> = [];
  let samples = 0;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      samples++;
      const i = (y * width + x) * 4;
      const R = data[i];
      const G = data[i + 1];
      const B = data[i + 2];
      const max = Math.max(R, G, B);
      const min = Math.min(R, G, B);
      if (max >= 252 || max < 100) continue;
      if ((max - min) / max > 0.3) continue;
      if (B > R && (B - R) / max > 0.08) continue; // ngả xanh: có thể là nước đổi màu
      candidates.push([R + G + B, R, G, B]);
    }
  }
  if (candidates.length < Math.max(30, samples * 0.01)) return null;
  candidates.sort((p, q) => q[0] - p[0]);
  const top = candidates.slice(0, Math.max(10, Math.round(candidates.length * 0.1)));
  const white: RGB = [
    Math.round(median(top.map((c) => c[1]))),
    Math.round(median(top.map((c) => c[2]))),
    Math.round(median(top.map((c) => c[3]))),
  ];
  return Math.max(...white) >= 110 ? white : null;
}

export type ReadingNote = "noWhite" | "glare" | "uneven" | "dark" | "yellow" | "reddish" | "offScale";
export type Confidence = "high" | "medium" | "low";

export type ColorReading = {
  /** Mức trên thang 0–4 (khớp COLOR_SCALE). */
  level: number;
  /** Vị trí liên tục 0–4 để hiển thị trên thanh màu. */
  position: number;
  distance: number;
  /** Màu nước sau cân bằng trắng. */
  corrected: RGB;
  notes: ReadingNote[];
  confidence: Confidence;
};

export function readWaterColor(sample: RegionSample, white: RGB | null): ColorReading {
  const corrected = white ? whiteBalance(sample.color, white) : sample.color;
  const lab = rgbToLab(corrected);
  const [L, a, b] = lab;
  const blue = isBlueHue(corrected);
  // Xanh tím than, xanh đen: bỏ phần a* dương rồi mới so, nếu không sẽ bị coi là lệch khỏi thang.
  const match = matchScale(blue ? [L, Math.min(a, 0), b] : lab);

  const notes: ReadingNote[] = [];
  if (!white) notes.push("noWhite");
  if (sample.glare > 0.35 || sample.used < 12) notes.push("glare");
  if (sample.spread > 10) notes.push("uneven");
  // Có sứ trắng để so thì xét độ sáng của sứ: nước xanh đen vốn đã tối, không phải do thiếu đèn.
  if (white ? rgbToLab(white)[0] < 40 : L < 15) notes.push("dark");
  // Sắc đỏ/hồng/tím: thang chỉ có các sắc xanh nên đây là dấu hiệu nhiễu màu (thực phẩm, phẩm màu…).
  const reddish = a > 10 && !blue;
  // Hơi vàng nhưng không ngả xanh lá: màu nước tiểu thông thường, không có phản ứng xanh.
  const yellow = !reddish && b > 8 && a > -5;
  if (reddish) notes.push("reddish");
  if (yellow) notes.push("yellow");
  if (!reddish && !yellow && match.distance > 20) notes.push("offScale");

  // Xanh đen, tối hơn cả màu đậm nhất của thang: vẫn là mức cao nhất, không để nằm lưng chừng với mức dưới.
  const beyond = blue && L < DARKEST && Math.hypot(a, b) > 12 ? MAX_LEVEL - 0.5 + (DARKEST - L) / 16 : 0;
  const position = yellow ? 0 : Math.min(MAX_LEVEL, Math.max(0, match.position, beyond));
  const level = Math.round(position);

  const serious = notes.filter((n) => n === "reddish" || n === "offScale" || n === "dark" || n === "glare").length;
  const minor = notes.filter((n) => n === "noWhite" || n === "uneven").length + (!yellow && match.distance > 12 ? 1 : 0);
  const confidence: Confidence = serious > 0 || minor >= 2 ? "low" : minor === 1 ? "medium" : "high";

  return { level, position, distance: match.distance, corrected, notes, confidence };
}

export const NOTE_TEXT: Record<ReadingNote, string> = {
  noWhite:
    "Ảnh chưa có vùng sứ trắng rõ ràng để cân bằng màu. Hãy chụp lấy cả phần sứ trắng quanh vùng nước.",
  glare: "Vùng nước bị lóa sáng. Hãy tắt đèn flash rồi chụp lại.",
  uneven: "Màu trong vùng nước không đều, có thể do bóng đổ. Hãy chụp lại từ trên xuống.",
  dark: "Ảnh hơi tối. Hãy bật đèn phòng rồi chụp lại.",
  yellow: "Nước hơi ngả vàng (thường do màu nước tiểu), không thấy sắc xanh.",
  reddish:
    "Nước có sắc đỏ hoặc tím, có thể do thực phẩm hay phẩm màu (thanh long đỏ, củ dền). Hãy đọc lại ở lần sau; nếu nghi có máu trong nước tiểu, hãy đi khám sớm.",
  offScale: "Màu nước không khớp rõ với thang màu. Hãy đối chiếu trực tiếp với thẻ màu trong hộp.",
};

export const CONFIDENCE_TEXT: Record<Confidence, string> = { high: "cao", medium: "trung bình", low: "thấp" };

/* ---------------- Gộp nhiều ảnh của cùng một lần thử ---------------- */

/** Vị trí trung bình phải lệch quá mức này thì mới đổi mức đã báo (tránh nhảy mức vì ánh sáng hơi khác). */
const HOLD = 0.7;

export type TestResult = {
  level: number;
  /** Vị trí hiển thị trên thang, luôn nằm trong ô của `level`. */
  position: number;
  /** Màu nước đại diện (ảnh có vị trí gần trung vị nhất). */
  color: RGB;
  shots: number;
  /** Các ảnh lệch nhau không quá một mức. */
  consistent: boolean;
  notes: ReadingNote[];
  confidence: Confidence;
};

/**
 * Kết quả chung của các ảnh chụp cùng một lần thử (theo thứ tự chụp): lấy trung vị, bỏ ảnh kém tin cậy nếu còn ảnh tốt,
 * và giữ nguyên mức đã báo khi ảnh sau chỉ lệch nhẹ — chụp lại cùng một nước sẽ ra cùng một mức.
 */
export function combineShots(readings: readonly ColorReading[]): TestResult | null {
  if (!readings.length) return null;
  const pool = (upTo: number) => {
    const seen = readings.slice(0, upTo);
    const good = seen.filter((r) => r.confidence !== "low");
    return good.length ? good : seen;
  };

  let level = Math.round(readings[0].position);
  let position = readings[0].position;
  for (let n = 2; n <= readings.length; n++) {
    position = median(pool(n).map((r) => r.position));
    if (Math.abs(position - level) > HOLD) level = Math.round(position);
  }

  const used = pool(readings.length);
  const positions = used.map((r) => r.position);
  const best = used.reduce((a, b) => (Math.abs(b.position - position) < Math.abs(a.position - position) ? b : a));
  const consistent = Math.max(...positions) - Math.min(...positions) <= 1;
  return {
    level,
    position: Math.min(MAX_LEVEL, Math.max(0, Math.min(level + 0.45, Math.max(level - 0.45, position)))),
    color: best.corrected,
    shots: readings.length,
    consistent,
    notes: best.notes,
    confidence: consistent ? best.confidence : "low",
  };
}

/** Câu trả lời của trợ lý cho kết quả đọc màu (định dạng RichText: dòng "- " và **đậm**). */
export function describeTest(result: TestResult, situations: readonly SituationId[] = []) {
  const shots =
    result.shots > 1
      ? result.consistent
        ? `${result.shots} ảnh của cùng một lần thử cho kết quả đồng nhất.`
        : `${result.shots} ảnh lệch nhau hơn một mức. Hãy bật đủ đèn, chụp lại cả vùng nước lẫn sứ trắng.`
      : "";
  return [
    adviceText(result.level, situations),
    "",
    ...result.notes.map((n) => `- ${NOTE_TEXT[n]}`),
    `- Độ tin cậy của ảnh: **${CONFIDENCE_TEXT[result.confidence]}**.${shots ? ` ${shots}` : ""}`,
  ].join("\n");
}
