import { renderOgImage } from "@/lib/og";

export const alt = "GlucoScent — Phát hiện sớm, an tâm mỗi ngày";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Giải pháp Passive Health-Tech",
    title: "Phát hiện sớm, an tâm mỗi ngày.",
    subtitle: "Viên nén sinh học thả két nước — theo dõi dấu hiệu đường trong nước tiểu ngay tại nhà.",
  });
}
