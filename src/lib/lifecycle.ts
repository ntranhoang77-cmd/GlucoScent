import { PRICE_PER_FLUSH, SITE } from "./site";

/**
 * Dữ liệu cho phần "Vòng đời viên nén" (trang Cơ chế sản phẩm).
 * Vòng đời tính theo số lần xả (lên tới 500 lần/viên), không theo số ngày:
 * thời gian dùng thực tế tùy số lần xả của mỗi gia đình.
 */

export const MAX_FLUSHES = SITE.flushesPerTablet;
/** Bước nhảy của thanh trượt (lần xả). */
export const FLUSH_STEP = 10;
export const COST_PER_FLUSH = PRICE_PER_FLUSH;

export type StageId = "start" | "active" | "reminder" | "dissolved";

export type Stage = {
  id: StageId;
  /** Lần xả bắt đầu & kết thúc của giai đoạn trên thanh trượt (0 = lúc thả viên). */
  from: number;
  to: number;
  when: string;
  title: string;
  text: string;
};

export const STAGES: Stage[] = [
  {
    id: "start",
    from: 0,
    to: 0,
    when: "Bắt đầu",
    title: "Thả viên mới",
    text: "Thả 01 viên vào góc két nước, đợi 10 phút rồi nhấn xả để lớp enzym phủ đều lòng bồn cầu.",
  },
  {
    id: "active",
    from: 1,
    to: 449,
    when: "Sau mỗi lần xả",
    title: "Tan dần đều, theo dõi liên tục",
    text: "Cả nhà sinh hoạt như bình thường. Mỗi lần xả, viên nén tan một phần nhỏ như nhau. Sau khi đi vệ sinh, đợi 20–30 giây và quan sát màu nước trước khi xả.",
  },
  {
    id: "reminder",
    from: 450,
    to: MAX_FLUSHES - 1,
    when: "Gần hết viên",
    title: "Nhắc thay viên qua Zalo OA",
    text: "Zalo OA nhắc bạn chuẩn bị viên mới để việc theo dõi không bị gián đoạn (khi bạn chọn nhận nhắc lịch lúc đăng ký).",
  },
  {
    id: "dissolved",
    from: MAX_FLUSHES,
    to: MAX_FLUSHES,
    when: `Lần xả thứ ${MAX_FLUSHES}`,
    title: "Tự tiêu sinh học",
    text: "Viên nén tan hết, không để lại que thử hay rác thải y tế — Zero Medical Waste. Thả viên mới để tiếp tục.",
  },
];

export const clampFlushes = (n: number) => Math.min(MAX_FLUSHES, Math.max(0, Math.round(n)));

export const stageOf = (flushes: number) => {
  const n = clampFlushes(flushes);
  return STAGES.find((s) => n >= s.from && n <= s.to) ?? STAGES[0];
};

/** Phần viên nén còn lại (0–1): viên tan đều nên giảm tuyến tính theo số lần xả. */
export const remainingShare = (flushes: number) => 1 - clampFlushes(flushes) / MAX_FLUSHES;
