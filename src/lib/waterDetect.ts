import {
  estimateWhite,
  isBlueHue,
  matchScale,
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
 * Ảnh được chia thành lưới ô vuông. Mỗi ô được cân bằng trắng rồi chấm độ xanh, và xét xem có phải sứ trắng.
 * - Có vùng xanh liền nhau, mép rõ, gọn và gần giữa ảnh → đó là vùng nước.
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

/** `ceramic`: sứ trắng rõ, dùng làm chuẩn màu; `pale`: sứ hoặc nước trong, chấp nhận ngả màu nhẹ do ánh sáng. */
type Cell = { rgb: RGB; lab: Lab; blue: number; ceramic: boolean; pale: boolean };

const CELLS_PER_SIDE = 56;

/** Các ngưỡng độ đậm (tính theo mức trên thang) được thử lần lượt: ngưỡng cao tách nước khỏi phần sứ bị ánh sáng nhuộm xanh. */
const BLUE_STEPS = [0.4, 0.6, 0.85, 1.2, 1.7, 2.4];

/** Mép vùng nước phải gắt ít nhất chừng này (mức); bóng đổ trên sứ thì nhạt dần nên không đạt. */
const MIN_EDGE = 0.3;

/** Điểm tối thiểu để coi là vùng nước: bỏ qua chữ, nắp chai, đồ vật xanh nhỏ nằm lệch ở góc ảnh. */
const MIN_SCORE = 0.12;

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
  const beside = blob && porcelainBeside(cells, cols, rows, blob.all);
  const around = () => ceramicAround(cells, cols, rows, size, area, (cell) => cell.ceramic || (!blob && cell.pale));
  const white = beside && !isShaded(beside, sample.color) ? beside : (around() ?? globalWhite);
  return { x, y, rx, ry, sample, white };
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
  const balanced = white ? whiteBalance(rgb, white) : rgb;
  const lab = rgbToLab(balanced);
  const [L, a, bb] = lab;
  const blue = blueness(balanced, lab);
  return {
    rgb,
    lab,
    blue,
    ceramic: L > 66 && Math.abs(a) < 7 && bb > -6 && bb < 14,
    pale: L > 60 && Math.abs(a) < 7 && bb < 14 && blue < BLUE_STEPS[0],
  };
}

/** Độ đậm của sắc xanh, tính theo mức trên thang (0–4). Không phải sắc xanh, hoặc gần như xám → 0. */
function blueness(rgb: RGB, [L, a, b]: Lab) {
  const teal = a < -12 && b < 10;
  const blue = b < -4 && (a < 6 || isBlueHue(rgb));
  if (!teal && !blue) return 0;
  const colorful = Math.min(1, Math.max(0, (Math.max(0, -a) + Math.max(0, -b) - 4) / 10));
  return Math.max(matchScale([L, Math.min(a, 0), b]).position * colorful, teal ? -a / 20 : 0);
}

/** `all`: mọi ô của vùng nước; `core`: bỏ viền ngoài, chỗ nước pha với sứ. */
type Blob = { all: number[]; core: number[]; minCol: number; maxCol: number; minRow: number; maxRow: number };

/** Vùng ô xanh liền nhau giống lòng bồn nhất: mép rõ, đủ lớn, gọn, gần giữa ảnh, ít chạm mép ảnh. */
function findBlueRegion(cells: Array<Cell | null>, cols: number, rows: number): Blob | null {
  let best: { score: number; cells: number[] } | null = null;
  for (const step of BLUE_STEPS) {
    const found = bestRegionAt(step, cells, cols, rows);
    if (found && found.score > (best?.score ?? MIN_SCORE)) best = found;
  }
  if (!best) return null;

  // Bỏ viền ngoài (chỗ nước pha với sứ trắng) để lấy màu đúng ở lòng vùng nước.
  const all = new Set(best.cells);
  const core = best.cells.filter((m) => {
    const around = neighbours(m, cols, rows);
    return around.length === 4 && around.every((n) => all.has(n));
  });
  const kept = core.length >= 6 ? core : best.cells;
  return { all: best.cells, core: kept, ...bounds(kept, cols) };
}

function bestRegionAt(step: number, cells: Array<Cell | null>, cols: number, rows: number) {
  const isBlue = (at: number) => (cells[at]?.blue ?? 0) >= step;
  const seen = new Uint8Array(cells.length);
  let best: { score: number; cells: number[] } | null = null;
  for (let start = 0; start < cells.length; start++) {
    if (seen[start] || !isBlue(start)) continue;
    const stack = [start];
    const members: number[] = [];
    seen[start] = 1;
    while (stack.length) {
      const at = stack.pop() as number;
      members.push(at);
      for (const next of neighbours(at, cols, rows)) {
        if (!seen[next] && isBlue(next)) {
          seen[next] = 1;
          stack.push(next);
        }
      }
    }
    if (members.length < cells.length * 0.006) continue;
    const box = bounds(members, cols);
    const [boxCols, boxRows] = [box.maxCol - box.minCol + 1, box.maxRow - box.minRow + 1];
    if (Math.max(boxCols / boxRows, boxRows / boxCols) > 4) continue; // dải dài, mảnh: không phải mặt nước
    // Rộng gần cả ảnh mà chỉ xám xanh nhạt: là cả lòng bồn bị nhuộm màu, không phải mặt nước.
    if (members.length > cells.length * 0.3 && looksTinted(members.map((m) => cells[m] as Cell))) continue;
    const { contrast, porcelain } = readEdge(members, cells, cols, rows);
    if (contrast < MIN_EDGE || middleShare(members, box, cells, cols) < 0.4) continue;
    const edge = members.filter((m) => {
      const c = m % cols;
      const r = Math.floor(m / cols);
      return c === 0 || r === 0 || c === cols - 1 || r === rows - 1;
    }).length;
    const dx = (box.minCol + box.maxCol + 1) / 2 / cols - 0.5;
    const dy = (box.minRow + box.maxRow + 1) / 2 / rows - 0.52;
    const score =
      Math.min(1, members.length / cells.length / 0.03) *
      Math.exp(-(dx * dx + dy * dy) / 0.12) *
      (members.length / (boxCols * boxRows)) *
      Math.max(0, 1 - (3 * edge) / Math.sqrt(members.length)) *
      Math.min(1, contrast / 1.5) *
      (0.2 + 0.8 * porcelain);
    if (score > (best?.score ?? 0)) best = { score, cells: members };
  }
  return best;
}

/** Chỉ xám xanh nhạt, không có sắc xanh lơ của thang: giống sứ bị ánh sáng nhuộm màu hơn là nước đổi màu. */
function looksTinted(group: Cell[]) {
  const middle = (read: (cell: Cell) => number) => median(group.map(read));
  const blue = middle((cell) => cell.blue);
  return blue >= BLUE_STEPS[0] && blue < 1.3 && middle((cell) => cell.lab[1]) > -6.5;
}

/** Phần lõi của vùng có đặc không: vành sứ ngả xanh bao quanh nước trong thì rỗng ở giữa. Ô lóa sáng được bỏ qua. */
function middleShare(members: number[], box: ReturnType<typeof bounds>, cells: Array<Cell | null>, cols: number) {
  const inside = new Set(members);
  const [cx, cy] = [(box.minCol + box.maxCol) / 2, (box.minRow + box.maxRow) / 2];
  const [rx, ry] = [Math.max(1, (box.maxCol - box.minCol) / 4), Math.max(1, (box.maxRow - box.minRow) / 4)];
  let hit = 0;
  let total = 0;
  for (let r = Math.ceil(cy - ry); r <= cy + ry; r++) {
    for (let c = Math.ceil(cx - rx); c <= cx + rx; c++) {
      if (((c - cx) / rx) ** 2 + ((r - cy) / ry) ** 2 > 1 || !cells[r * cols + c]) continue;
      total++;
      if (inside.has(r * cols + c)) hit++;
    }
  }
  return total ? hit / total : 1;
}

/**
 * Đường viền của vùng, xét ô ngay trong mép với ô cách mép hai ô về phía ngoài:
 * - `contrast`: độ xanh chênh nhau bao nhiêu;
 * - `porcelain`: bao nhiêu phần bên ngoài là sứ sáng (chấp nhận sứ bị ánh sáng nhuộm hơi xanh, hơi vàng).
 */
function readEdge(members: number[], cells: Array<Cell | null>, cols: number, rows: number) {
  const inside = new Set(members);
  const drops: number[] = [];
  let light = 0;
  for (const m of members) {
    const c = m % cols;
    const r = Math.floor(m / cols);
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [nc, nr] = [c + dc, r + dr];
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || inside.has(nr * cols + nc)) continue;
      const far = cells[Math.min(rows - 1, Math.max(0, r + 2 * dr)) * cols + Math.min(cols - 1, Math.max(0, c + 2 * dc))];
      const near = inside.has((r - dr) * cols + c - dc) ? cells[(r - dr) * cols + c - dc] : cells[m];
      if (!far || !near) continue;
      drops.push(near.blue - far.blue);
      if (far.lab[0] > 45 && Math.hypot(far.lab[1], far.lab[2]) < 22) light++;
    }
  }
  return { contrast: median(drops), porcelain: drops.length ? light / drops.length : 0 };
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

/**
 * Nước trong: chỉ kết luận khi ảnh có đủ sứ trắng và vùng giữa cũng sáng, gần như không màu (hoặc hơi vàng).
 * Cả lòng bồn ngả xanh rõ thì không phân biệt được với nước xanh nhạt → không đoán, để người dùng chụp lại hoặc chạm chọn.
 */
function clearWaterArea(cells: Array<Cell | null>, cols: number, rows: number, size: number, hasWhite: boolean) {
  if (!hasWhite) return null;
  if (cells.filter((c) => c?.ceramic || c?.pale).length < cells.length * 0.15) return null;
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
  if (center.length < 6 || looksTinted(center)) return null;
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

/**
 * Sứ sát mép nước (cách mép 2 đến 4 ô), chấp nhận bị nhuộm màu nhẹ: nó nằm cùng chỗ sáng tối với nước,
 * nên so với nó thì đọc được đúng phần màu do nước tạo ra.
 */
function porcelainBeside(cells: Array<Cell | null>, cols: number, rows: number, water: number[]): RGB | null {
  let edge = water;
  const seen = new Set(water);
  const ring: Cell[] = [];
  for (let step = 1; step <= 4; step++) {
    const next: number[] = [];
    for (const at of edge) {
      for (const n of neighbours(at, cols, rows)) {
        if (seen.has(n)) continue;
        seen.add(n);
        next.push(n);
        const cell = cells[n];
        if (step > 1 && cell && cell.blue < 1.3 && cell.lab[0] > 55 && Math.hypot(cell.lab[1], cell.lab[2]) < 22) ring.push(cell);
      }
    }
    edge = next;
  }
  return ring.length < 16 ? null : brightest(ring, 0.5);
}

/** Nước không thể sáng hơn sứ trắng ở cùng chỗ: nếu sáng hơn thì chỗ sứ đó đang bị bóng che, không dùng làm chuẩn được. */
const isShaded = (white: RGB, water: RGB) => water.some((value, k) => value > white[k] * 1.06 + 2);

/** Màu trung vị của phần ô sáng nhất. */
function brightest(ring: Cell[], share: number): RGB {
  const top = [...ring].sort((p, q) => q.lab[0] - p.lab[0]).slice(0, Math.max(6, Math.round(ring.length * share)));
  return [0, 1, 2].map((k) => Math.round(median(top.map((c) => c.rgb[k])))) as unknown as RGB;
}

/** Sứ trắng ngay quanh vùng nước: nhận cùng ánh sáng với nước nên cân bằng màu ổn định hơn cả ảnh. */
function ceramicAround(
  cells: Array<Cell | null>,
  cols: number,
  rows: number,
  size: number,
  area: { x0: number; y0: number; x1: number; y1: number },
  usable: (cell: Cell) => boolean,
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
      if (cell && usable(cell)) ring.push(cell);
    }
  }
  return ring.length < 12 ? null : brightest(ring, 0.3);
}
