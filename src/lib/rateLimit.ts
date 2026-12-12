/**
 * Giới hạn tần suất theo cửa sổ trượt, lưu trong bộ nhớ tiến trình.
 * Đủ cho một máy chủ Node; khi chạy nhiều phiên bản (serverless, nhiều máy) nên chuyển sang Redis/KV.
 */
export function createRateLimiter({ limit, windowMs, maxKeys = 5000 }: { limit: number; windowMs: number; maxKeys?: number }) {
  const hits = new Map<string, number[]>();

  /** Ghi nhận một lượt cho `key`; trả về true nếu đã vượt `limit` lượt trong `windowMs` gần nhất. */
  return function isLimited(key: string, now = Date.now()) {
    const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    list.push(now);
    hits.set(key, list);
    if (hits.size > maxKeys) {
      for (const [k, times] of hits) if (times.every((t) => now - t >= windowMs)) hits.delete(k);
    }
    return list.length > limit;
  };
}

/** IP của người gửi (sau proxy/CDN), dùng làm khóa giới hạn tần suất. */
export function clientIp(request: Request) {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : request.headers.get("x-real-ip"))?.trim() || "unknown";
}
