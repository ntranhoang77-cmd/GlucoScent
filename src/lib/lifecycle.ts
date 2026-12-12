import { SITE } from "./site";

/** Dữ liệu cho phần "Vòng đời 30 ngày" (trang Cơ chế sản phẩm). Chỉ dùng số liệu đã công bố. */

export const CYCLE_DAYS = 30;
export const FLUSHES = { min: 400, max: 500 };
export const COST_PER_DAY = Math.round(SITE.pricePerMonth / CYCLE_DAYS / 100) * 100;

export type StageId = "start" | "active" | "reminder" | "dissolved";

export type Stage = {
  id: StageId;
  /** Ngày bắt đầu & kết thúc của giai đoạn trên thanh trượt (0 = lúc thả viên). */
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
    to: 26,
    when: "Hằng ngày",
    title: "Hoạt động sau mỗi lần xả",
    text: "Cả nhà sinh hoạt như bình thường. Sau khi đi vệ sinh, đợi 20–30 giây và quan sát màu nước trước khi xả.",
  },
  {
    id: "reminder",
    from: 27,
    to: 29,
    when: "Cuối chu kỳ",
    title: "Nhắc thay viên qua Zalo OA",
    text: "Zalo OA nhắc bạn chuẩn bị viên mới cho chu kỳ tiếp theo (khi bạn chọn nhận nhắc lịch lúc đăng ký).",
  },
  {
    id: "dissolved",
    from: 30,
    to: 30,
    when: "Khoảng ngày 30",
    title: "Tự tiêu sinh học",
    text: "Viên nén tự tiêu hết, không để lại que thử hay rác thải y tế — Zero Medical Waste. Thả viên mới để tiếp tục.",
  },
];

export const stageOf = (day: number) => STAGES.find((s) => day >= s.from && day <= s.to) ?? STAGES[0];

/** Ước tính số lần xả tích lũy (theo mức trung bình 400–500 lần cho mỗi viên), làm tròn tới chục. */
export function flushRange(day: number) {
  const d = Math.min(CYCLE_DAYS, Math.max(0, day));
  if (d === 0) return { min: 0, max: 0 };
  const round = (n: number) => (n >= 10 ? Math.round(n / 10) * 10 : Math.round(n));
  return { min: round((d * FLUSHES.min) / CYCLE_DAYS), max: round((d * FLUSHES.max) / CYCLE_DAYS) };
}
