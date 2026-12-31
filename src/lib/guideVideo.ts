/**
 * Video hướng dẫn chính thức (chỉ có nhạc, không có lời). Cách thay video: xem mục "Video hướng dẫn" trong README.
 * Đổi nội dung video thì đổi luôn tên tệp (v2 → v3), vì trình duyệt giữ bản cũ 7 ngày.
 */
export const GUIDE_VIDEO = {
  /** Bản nhẹ cho Chrome, Edge, Firefox và máy Apple đời mới. */
  webm: "/media/huong-dan-v2.webm",
  /** Bản mọi máy đều phát được. */
  mp4: "/media/huong-dan-v2.mp4",
  poster: "/media/huong-dan-v2.webp",
  posterSmall: "/media/huong-dan-v2-nho.webp",
  seconds: 58.5,
  published: "2026-12-31T00:00:00+07:00",
} as const;

export type Chapter = {
  /** Giây bắt đầu, lấy lúc tiêu đề của đoạn vừa hiện ra. */
  at: number;
  title: string;
  text: string;
  /** Số bước sử dụng; các đoạn sau bước 4 thì không có. */
  step?: number;
};

export const CHAPTERS: Chapter[] = [
  { at: 4.3, step: 1, title: "Lắp đặt", text: "Thả viên nén vào két nước, chờ 10 phút." },
  { at: 10.5, step: 2, title: "Kích hoạt", text: "Xả nước để enzym phủ lòng bồn cầu." },
  { at: 16.7, step: 3, title: "Sinh hoạt", text: "Đi vệ sinh như bình thường." },
  { at: 21, step: 4, title: "Nhận diện", text: "Nhìn màu nước trước khi xả." },
  { at: 27.3, title: "Nếu nước đổi màu", text: "Đổi màu 3 ngày liên tiếp thì đến cơ sở y tế." },
  { at: 33.5, title: "Lưu ý", text: "Dùng an toàn, đọc kết quả cho đúng." },
];

/** Đoạn đang phát ở giây thứ `time`; -1 là phần mở đầu. */
export const chapterAt = (time: number) => CHAPTERS.findLastIndex((c) => time >= c.at);

/** Đoạn thứ `index` đã phát được bao nhiêu phần (0…1). */
export function chapterProgress(index: number, time: number) {
  const { at } = CHAPTERS[index];
  const end = CHAPTERS[index + 1]?.at ?? GUIDE_VIDEO.seconds;
  return Math.min(1, Math.max(0, (time - at) / (end - at)));
}
