import {
  estimateWhite,
  median,
  rgbToLab,
  samplePixels,
  whiteBalance,
  type Lab,
  type RGB,
  type RegionSample,
} from "./colorAnalysis";

/**
 * Tự quét vùng nước trong ảnh lòng bồn cầu (chạy trên trình duyệt, không cần chạm tay).
 *
 * Ảnh được chia thành lưới ô vuông. Mỗi ô được cân bằng trắng rồi phân loại: ngả xanh, sứ trắng hoặc khác.
 * - Có vùng xanh liền nhau, gọn và gần giữa ảnh → đó là vùng nước.
 * - Không có vùng xanh nhưng thấy rõ sứ trắng → nước trong, lấy vùng giữa lòng bồn.
 * - Không giống lòng bồn cầu → null, để người dùng tự chạm chọn.
 * Mọi bước đều cố định (không ngẫu nhiên) nên cùng một ảnh luôn ra cùng một kết quả.
 */
export type WaterScan = {
  /** Tâm và bán trục vùng nước (điểm ảnh) để vẽ khung. */
  x: number;
  y: number;
  rx: number;
  ry: number;
  sample: RegionSample;
  /** Màu sứ trắng quanh vùng nước, dùng để cân bằng màu. */
  white: RGB | null;
};

type Cell = { rgb: RGB; lab: Lab; blue: boolean; ceramic: boolean };

const CELLS_PER_SIDE = 56;

export function detectWater(data: ArrayLike<number>, width: number, height: number): WaterScan | null {
  const size = Math.max(3, Math.round(Math.min(width, height) / CELLS_PER_SIDE));
  const cols = Math.floor(width / size);
  const rows = Math.floor(height / size);
  if (cols < 8 || rows < 8) return null;

  const globalWhite = estimateWhite(data, width, height);
  const cells: Array<Cell | null> = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) cells.push(readCell(data, width, col * size, row * size, size, globalWhite));
  }

  const blob = findBlueRegion(cells, cols, rows);
  const inBlob = blob && new Set(blob.core);
  const area = blob
    ? { x0: blob.minCol * size, y0: blob.minRow * size, x1: (blob.maxCol + 1) * size - 1, y1: (blob.maxRow + 1) * size - 1 }
    : clearWaterArea(cells, cols, rows, size, globalWhite !== null);
  if (!area) return null;

  const x = (area.x0 + area.x1) / 2;
  const y = (area.y0 + area.y1) / 2;
  const rx = (area.x1 - area.x0) / 2;
  const ry = (area.y1 - area.y0) / 2;
  const sample = samplePixels(data, width, height, area, (px, py) =>
    inBlob
      ? inBlob.has(Math.floor(py / size) * cols + Math.floor(px / size))
      : ((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 <= 1,
  );
  if (!sample || sample.used < 12) return null;
  return { x, y, rx, ry, sample, white: ceramicAround(cells, cols, rows, size, area) ?? globalWhite };
}

function readCell(data: ArrayLike<number>, width: number, x0: number, y0: number, size: number, white: RGB | null): Cell | null {
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  const step = Math.max(1, Math.floor(size / 5));
  for (let y = y0; y < y0 + size; y += step) {
    for (let x = x0; x < x0 + size; x += step) {
      const i = (y * width + x) * 4;
      const max = Math.max(data[i], data[i + 1], data[i + 2]);
      if (max < 10 || (max >= 250 && Math.min(data[i], data[i + 1], data[i + 2]) >= 228)) continue;
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
      n++;
    }
  }
  if (!n) return null; // ô lóa sáng hoặc tối đen
  const rgb: RGB = [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
  const lab = rgbToLab(white ? whiteBalance(rgb, white) : rgb);
  const [L, a, bb] = lab;
  return {
    rgb,
    lab,
    blue: (bb < -7 && a < 6) || (a < -12 && bb < 10),
    ceramic: L > 66 && Math.abs(a) < 7 && bb > -6 && bb < 14,
  };
}

type Blob = { core: number[]; minCol: number; maxCol: number; minRow: number; maxRow: number };

/** Vùng ô xanh liền nhau giống lòng bồn nhất: đủ lớn, gọn, gần giữa ảnh, ít chạm mép ảnh. */
function findBlueRegion(cells: Array<Cell | null>, cols: number, rows: number): Blob | null {
  const seen = new Uint8Array(cells.length);
  let best: { score: number; cells: number[] } | null = null;
  for (let start = 0; start < cells.length; start++) {
    if (seen[start] || !cells[start]?.blue) continue;
    const stack = [start];
    const members: number[] = [];
    seen[start] = 1;
    while (stack.length) {
      const at = stack.pop() as number;
      members.push(at);
      for (const next of neighbours(at, cols, rows)) {
        if (!seen[next] && cells[next]?.blue) {
          seen[next] = 1;
          stack.push(next);
        }
      }
    }
    if (members.length < cells.length * 0.006) continue;
    const box = bounds(members, cols);
    const boxArea = (box.maxCol - box.minCol + 1) * (box.maxRow - box.minRow + 1);
    const edge = members.filter((m) => {
      const c = m % cols;
      const r = Math.floor(m / cols);
      return c === 0 || r === 0 || c === cols - 1 || r === rows - 1;
    }).length;
    const dx = (box.minCol + box.maxCol + 1) / 2 / cols - 0.5;
    const dy = (box.minRow + box.maxRow + 1) / 2 / rows - 0.52;
    const score =
      Math.min(0.3, members.length / cells.length) *
      Math.exp(-(dx * dx + dy * dy) / 0.12) *
      (members.length / boxArea) *
      Math.max(0, 1 - (3 * edge) / Math.sqrt(members.length));
    if (score > (best?.score ?? 0.002)) best = { score, cells: members };
  }
  if (!best) return null;

  // Bỏ viền ngoài (chỗ nước pha với sứ trắng) để lấy màu đúng ở lòng vùng nước.
  const all = new Set(best.cells);
  const core = best.cells.filter((m) => {
    const around = neighbours(m, cols, rows);
    return around.length === 4 && around.every((n) => all.has(n));
  });
  const kept = core.length >= 6 ? core : best.cells;
  return { core: kept, ...bounds(kept, cols) };
}

const neighbours = (at: number, cols: number, rows: number) => {
  const c = at % cols;
  const r = Math.floor(at / cols);
  const out: number[] = [];
  if (c > 0) out.push(at - 1);
  if (c < cols - 1) out.push(at + 1);
  if (r > 0) out.push(at - cols);
  if (r < rows - 1) out.push(at + cols);
  return out;
};

function bounds(members: number[], cols: number) {
  let minCol = Number.POSITIVE_INFINITY;
  let maxCol = 0;
  let minRow = Number.POSITIVE_INFINITY;
  let maxRow = 0;
  for (const m of members) {
    const c = m % cols;
    const r = Math.floor(m / cols);
    minCol = Math.min(minCol, c);
    maxCol = Math.max(maxCol, c);
    minRow = Math.min(minRow, r);
    maxRow = Math.max(maxRow, r);
  }
  return { minCol, maxCol, minRow, maxRow };
}

/** Nước trong: chỉ kết luận khi ảnh có đủ sứ trắng và vùng giữa cũng sáng, gần như không màu (hoặc hơi vàng). */
function clearWaterArea(cells: Array<Cell | null>, cols: number, rows: number, size: number, hasWhite: boolean) {
  if (!hasWhite) return null;
  if (cells.filter((c) => c?.ceramic).length < cells.length * 0.15) return null;
  const radius = Math.max(2, Math.round(Math.min(cols, rows) * 0.1));
  const midCol = Math.floor(cols / 2);
  const midRow = Math.floor(rows * 0.54);
  const center: Cell[] = [];
  for (let r = midRow - radius; r <= midRow + radius; r++) {
    for (let c = midCol - radius; c <= midCol + radius; c++) {
      const cell = cells[r * cols + c];
      if (cell && (r - midRow) ** 2 + (c - midCol) ** 2 <= radius * radius) center.push(cell);
    }
  }
  if (center.length < 6) return null;
  const L = median(center.map((c) => c.lab[0]));
  const a = median(center.map((c) => c.lab[1]));
  const b = median(center.map((c) => c.lab[2]));
  if (L < 55 || a > 9 || Math.hypot(a, b) > 48) return null;
  return {
    x0: (midCol - radius) * size,
    y0: (midRow - radius) * size,
    x1: (midCol + radius + 1) * size - 1,
    y1: (midRow + radius + 1) * size - 1,
  };
}

/** Sứ trắng ngay quanh vùng nước: nhận cùng ánh sáng với nước nên cân bằng màu ổn định hơn cả ảnh. */
function ceramicAround(
  cells: Array<Cell | null>,
  cols: number,
  rows: number,
  size: number,
  area: { x0: number; y0: number; x1: number; y1: number },
): RGB | null {
  const pad = Math.max(3, Math.round((Math.max(area.x1 - area.x0, area.y1 - area.y0) / size) * 0.45));
  const c0 = Math.floor(area.x0 / size);
  const c1 = Math.floor(area.x1 / size);
  const r0 = Math.floor(area.y0 / size);
  const r1 = Math.floor(area.y1 / size);
  const ring: Cell[] = [];
  for (let r = Math.max(0, r0 - pad); r <= Math.min(rows - 1, r1 + pad); r++) {
    for (let c = Math.max(0, c0 - pad); c <= Math.min(cols - 1, c1 + pad); c++) {
      if (r >= r0 - 1 && r <= r1 + 1 && c >= c0 - 1 && c <= c1 + 1) continue;
      const cell = cells[r * cols + c];
      if (cell?.ceramic) ring.push(cell);
    }
  }
  if (ring.length < 12) return null;
  ring.sort((p, q) => q.lab[0] - p.lab[0]);
  const top = ring.slice(0, Math.max(6, Math.round(ring.length * 0.3)));
  return [
    Math.round(median(top.map((c) => c.rgb[0]))),
    Math.round(median(top.map((c) => c.rgb[1]))),
    Math.round(median(top.map((c) => c.rgb[2]))),
  ];
}
