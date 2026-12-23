import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";
/** Trang chạy trên HTTPS: tên miền khai báo là https:// hoặc đang build trên Vercel (luôn có HTTPS). */
const siteIsHttps = (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://") || process.env.VERCEL === "1";

/**
 * Chính sách bảo mật nội dung (CSP) không dùng nonce — phù hợp vì các trang được dựng tĩnh.
 * Chỉ bật khi chạy bản production (`next build` / `next start`); bản dev cần eval & websocket cho HMR.
 * Mọi tài nguyên (font, mô hình 3D dựng bằng code, API chat/đăng ký) đều cùng tên miền.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(siteIsHttps ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  ...(isProd ? [{ key: "Content-Security-Policy", value: csp }] : []),
  ...(isProd && siteIsHttps ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // Logo và ảnh xem trước 3D ít khi đổi: trình duyệt giữ lại 7 ngày để lần mở sau không phải tải nữa.
      { source: "/(brand|media)/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
    ];
  },
};

export default nextConfig;
