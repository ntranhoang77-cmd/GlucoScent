import { renderOgImage } from "@/lib/og";

export const alt = "Chính sách bảo mật của GlucoScent";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Quyền riêng tư",
    title: "Chính sách bảo mật GlucoScent.",
    subtitle: "Không thu thập kết quả màu · Không bán dữ liệu · Bạn có thể yêu cầu xóa bất kỳ lúc nào.",
  });
}
