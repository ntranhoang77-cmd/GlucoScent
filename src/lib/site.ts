function siteUrl() {
  const vercelHost = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");
  return url.replace(/\/$/, "");
}

export const SITE = {
  name: "GlucoScent",
  tagline: "Phát hiện sớm, an tâm mỗi ngày.",
  description:
    "GlucoScent — viên nén sinh học thả két nước bồn cầu, hỗ trợ tầm soát cảnh báo sớm ban đầu dấu hiệu đường trong nước tiểu ngay tại nhà. Không lấy máu, không thao tác phức tạp.",
  /** Giá mỗi viên. Các gói đặt trước tính theo số viên, xem PLAN_SIZES trong registerSchema.ts. */
  pricePerTablet: 80_000,
  /** Mỗi viên dùng được lên tới 500 lần xả. */
  flushesPerTablet: 500,
  /** Đặt NEXT_PUBLIC_ZALO_OA_URL = đường dẫn Zalo Official Account thật của GlucoScent. */
  zaloOaUrl: process.env.NEXT_PUBLIC_ZALO_OA_URL || "https://zalo.me/",
  /**
   * Tên miền chính thức (dùng cho SEO, sitemap, ảnh chia sẻ). Đặt NEXT_PUBLIC_SITE_URL khi có tên miền riêng;
   * nếu chưa đặt mà đang build trên Vercel thì tự dùng tên miền production của dự án (…vercel.app).
   */
  url: siteUrl(),
};

/** Chi phí cho mỗi lần xả: 80.000đ ÷ 500 lần = 160đ. */
export const PRICE_PER_FLUSH = Math.round(SITE.pricePerTablet / SITE.flushesPerTablet);

export const NAV_LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/co-che-san-pham", label: "Cơ chế sản phẩm" },
  { href: "/hoi-dap-dang-ky", label: "Hỏi đáp AI & Đăng ký" },
] as const;

export type ScaleLevel = {
  level: number;
  hex: string;
  name: string;
  intensity: string;
};

/** Dải màu đối chiếu — khớp với thẻ màu đi kèm trong hộp sản phẩm. */
export const COLOR_SCALE: ScaleLevel[] = [
  { level: 0, hex: "#F8FAFC", name: "Trắng / Trong", intensity: "Bình thường" },
  { level: 1, hex: "#BAE6FD", name: "Xanh nhạt", intensity: "Thay đổi nhẹ" },
  { level: 2, hex: "#38BDF8", name: "Xanh vừa", intensity: "Thay đổi vừa" },
  { level: 3, hex: "#0284C7", name: "Xanh dương", intensity: "Thay đổi rõ" },
  { level: 4, hex: "#0C4A6E", name: "Xanh biển đậm", intensity: "Thay đổi rất rõ" },
];

export const RESULT_COPY = {
  normal: {
    title: "Trạng thái bình thường",
    body: "Không ghi nhận dấu hiệu bất thường.",
  },
  changed: {
    title: "Có dấu hiệu thay đổi màu",
    body: "Hãy đối chiếu mức độ với bảng màu đi kèm trong hộp và theo dõi thêm hoặc chủ động kiểm tra tại cơ sở y tế.",
  },
} as const;

export const formatVnd = (value: number) =>
  `${new Intl.NumberFormat("vi-VN").format(value)}đ`;

export const MEDICAL_DISCLAIMER =
  "GlucoScent là sản phẩm hỗ trợ tầm soát cảnh báo sớm tại nhà, không phải thiết bị chẩn đoán và không thay thế xét nghiệm, chẩn đoán hay điều trị tại cơ sở y tế. Khi có dấu hiệu bất thường, vui lòng đến cơ sở y tế để được bác sĩ thăm khám.";
