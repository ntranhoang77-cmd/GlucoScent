import { renderOgImage } from "@/lib/og";

export const alt = "Hỏi đáp AI & đặt trước bộ trải nghiệm GlucoScent";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Hỏi đáp AI & Đăng ký",
    title: "Đặt trước bộ trải nghiệm GlucoScent.",
    subtitle: "Chỉ 80.000đ/tháng · Nhắc lịch thay viên qua Zalo OA · Trợ lý AI giải đáp 24/7.",
  });
}
