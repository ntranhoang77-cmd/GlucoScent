const FILE = "/media/lua-nuoc-v1";

/**
 * Nền lụa nước của video giới thiệu. Bản dọc cho điện thoại; trang con dùng chung ảnh nên chỉ tải một lần.
 * AVIF giữ dải màu chuyển mịn mà chỉ 9–14 KB; máy cũ không đọc được AVIF thì dùng bản WebP.
 */
export function Silk({ lazy }: { lazy?: boolean }) {
  return (
    <picture aria-hidden className="absolute inset-0 -z-10">
      <source media="(max-width: 767px)" type="image/avif" srcSet={`${FILE}-doc.avif`} width={900} height={1500} />
      <source media="(max-width: 767px)" srcSet={`${FILE}-doc.webp`} width={640} height={1067} />
      <source type="image/avif" srcSet={`${FILE}.avif`} width={2000} height={1150} />
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh nền đã tối ưu sẵn */}
      <img src={`${FILE}.webp`} width={1400} height={805} alt="" loading={lazy ? "lazy" : undefined} decoding="async" className="h-full w-full object-cover" />
    </picture>
  );
}
