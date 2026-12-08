import { renderOgImage } from "@/lib/og";

export const alt = "Cơ chế sản phẩm GlucoScent — hướng dẫn 4 bước trực quan 3D";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Cơ chế sản phẩm",
    title: "Hướng dẫn 4 bước trực quan 3D.",
    subtitle: "Thả viên vào két nước, xả nước, đi vệ sinh bình thường và đối chiếu màu với cột màu.",
  });
}
