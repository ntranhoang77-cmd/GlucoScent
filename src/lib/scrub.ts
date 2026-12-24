import type { CSSProperties } from "react";

/**
 * Kiểu cho phần tử `.scrub`: hoạt ảnh `k` chạy theo tay cuộn, trong đoạn a → b (0…1) của khối [data-scroll] bao ngoài.
 * Cơ chế ở app/motion.css.
 */
export const at = (k: string, a: number, b: number) => ({ "--k": k, "--a": a, "--b": b }) as CSSProperties;
