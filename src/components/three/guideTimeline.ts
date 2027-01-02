/** Mốc thời gian (giây) của từng bước — dùng chung cho cảnh 3D và giao diện HUD. */
export const TIMELINE = {
  step1: {
    lidOpenAt: 0.15,
    glassAt: 0.3,
    /** Viên nén hiện ra, lơ lửng trên miệng két. */
    showAt: 0.75,
    /** Khoảnh khắc trong ảnh chờ. Lần đầu mở, mô hình đi tiếp từ đây nên lúc đổi từ ảnh sang 3D không bị nhảy. */
    posterAt: 1.15,
    dropAt: 1.2,
    airDuration: 0.55,
    sinkDuration: 1.3,
    settledAt: 3.1,
  },
  step2: {
    waitEnd: 3.0, // "10 phút" tua nhanh
    pressStart: 3.0,
    pressEnd: 3.5,
    drainStart: 3.1,
    drainEnd: 3.9,
    coatStart: 3.3,
    coatEnd: 5.6,
    refillStart: 4.6,
    refillEnd: 7.0,
    doneAt: 6.4,
  },
  step3: {
    /** Vỏ hộp ghi "chờ 30 giây đến 1 phút, nhìn màu nước". */
    simulatedSeconds: 60,
    readWindowStart: 30,
    speed: 8, // 1 phút mô phỏng trong 7.5 giây
  },
} as const;

export type GuideStep = 1 | 2 | 3 | 4;

export type StepClock = {
  step: GuideStep;
  t: number;
};

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const segment = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x;
