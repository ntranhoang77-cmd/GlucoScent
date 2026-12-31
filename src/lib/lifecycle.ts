import { SITE } from "./site";

/**
 * Dữ liệu cho hình "một viên tan dần" (trang Cơ chế sản phẩm).
 * Vòng đời tính theo số lần xả (lên tới 500 lần/viên), không theo số ngày:
 * thời gian dùng thực tế tùy số lần xả của mỗi gia đình.
 */

export const MAX_FLUSHES = SITE.flushesPerTablet;
/** Bước nhảy của thanh trượt (lần xả). */
export const FLUSH_STEP = 10;

export type StageId = "start" | "active" | "reminder" | "dissolved";

export type Stage = {
  id: StageId;
  /** Lần xả bắt đầu & kết thúc của giai đoạn trên thanh trượt (0 = lúc thả viên). */
  from: number;
  to: number;
  label: string;
};

export const STAGES: Stage[] = [
  { id: "start", from: 0, to: 0, label: "Viên mới" },
  { id: "active", from: 1, to: 449, label: "Đang tan đều" },
  { id: "reminder", from: 450, to: MAX_FLUSHES - 1, label: "Sắp hết, chuẩn bị viên mới" },
  { id: "dissolved", from: MAX_FLUSHES, to: MAX_FLUSHES, label: "Tan hết, không để lại rác thải y tế" },
];

export const clampFlushes = (n: number) => Math.min(MAX_FLUSHES, Math.max(0, Math.round(n)));

export const stageOf = (flushes: number) => {
  const n = clampFlushes(flushes);
  return STAGES.find((s) => n >= s.from && n <= s.to) ?? STAGES[0];
};

/** Phần viên nén còn lại (0–1): viên tan đều nên giảm tuyến tính theo số lần xả. */
export const remainingShare = (flushes: number) => 1 - clampFlushes(flushes) / MAX_FLUSHES;
