"use client";

import { useEffect, useRef } from "react";

/** Bóng đổ dưới sàn: chỉ là một vệt mờ nên ảnh rất nhỏ (0,7 KB), đặt thẳng vào trang cho khỏi thêm một lượt tải. */
const SHADE =
  "data:image/webp;base64,UklGRrgCAABXRUJQVlA4WAoAAAAQAAAAUwAAHgAAQUxQSOMBAAARCQVtGzn6vXz8Af8/h4j+T0CCRO/dP2JfCfbupJeFbiRJjmTrvae/zB9178GPSKdiqU0ZIiZgAn70v+RPRyLS7XeMmWFfKaJKijwyNjO/2VhfIUn5JSVnji4Pt9lZ6VOSvNJLmibDEqIVZLbnXi9HH5R09aLBk6c21w5RpQavVyV9RLx0dd1mzJaZrCWJeBVrmz0XvaOUSs5t2AybYdKSSFG1bIa8PUqlHWu2Yba2hkYhrXihaKwmPYqUFoxZY8y5sJxBiELrkLdGiEzLsMx1YoLmzSGCgm5NZLFoHjehJddphh3XyJrrCBo0co0OWhJagydmzS5NE9vM43Usa63QIiHIwqyZNbNjeeOYSc7WtFhpiQiyiGDYNIO1bi3nETSMoFATseyCOddg5mGILiLGYK2mUNNi3rtmsGYtrVbOm2PGYgpBa/Rgl7nOGLTEi46zo2djNrEEQXYbhjXWPI68FqU3rKfNmtFQ3j1YZrhElCRvDGY8jZnrovesGRqxRLmpR7oY25hhmnuXMfOwSXhJItkbiJzzvK0tlDyc6dZCSiJ5f4hhnsz0pETHGOsiSSSRve+8zLQZz3ChcWkhEgn51Mza2ho2Idc5I4JaNF9wGcPkHnM20iTzheds2IO35lvP9wUAVlA4IK4AAADQBwCdASpUAB8APp0+m0mloyIhKrQN+LATiWMAyQQxAE5YdxKcl/p5p99nq+z47IhkJVZIWKizNzmXnyJqk1uW7l7x/+uaMAD++2Vg9SXU/Dzs4Y3yIkakQck+Kg1SJ9fVgUmgBHhY0LM1ptx/yUIyRfBFOC1Gptdp5qjVXFBJ3Czqox+/1SlpH1rkP/zO6+AnVYFc26O2PGQD+yW1RO86xUGB2cVoNAMD3wAAAAA=";

/** Đang lơ lửng thì đưa êm về đúng chỗ của mô hình 3D, để lúc đổi sang 3D viên nén không bị nhảy. */
function settle(box: HTMLElement) {
  for (const animation of box.getAnimations({ subtree: true })) {
    if (!("animationName" in animation) || !String(animation.animationName).endsWith("-bob")) continue;
    const el = (animation.effect as KeyframeEffect).target as HTMLElement;
    const { transform, opacity } = getComputedStyle(el);
    animation.cancel();
    el.animate([{ transform, opacity }, { transform: "none", opacity: 1 }], { duration: 500, easing: "ease-out" });
  }
}

/**
 * Viên nén chụp sẵn từ chính mô hình 3D, tách riêng bóng đổ: viên hạ xuống theo mực nước rồi nhấp nhô,
 * còn bóng nằm yên dưới sàn, tụ lại khi viên xuống thấp (chuyển động ở app/motion.css).
 * `still`: mô hình 3D đang mở, viên nén dừng lại chờ đổi.
 */
export function TabletPicture({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (still && ref.current) settle(ref.current);
  }, [still]);

  return (
    // Khung theo dõi chỉ là nửa dưới: cuộn tới giữa viên nén thì nó mới hạ xuống, để người xem kịp thấy.
    <div ref={ref} data-reveal="parts" className="absolute inset-x-0 bottom-0 h-[55%]" suppressHydrationWarning>
      <div className="absolute bottom-0 left-1/2 aspect-square h-[181.82%] -translate-x-1/2">
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh nhúng sẵn */}
        <img src={SHADE} width={84} height={31} alt="" className="tablet-shade absolute left-[12.5%] top-[67.5%] h-[27.5%] w-[75%] max-w-none" />
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
        <img src="/media/tablet-body-v2.webp" width={504} height={504} alt="" decoding="async" className="tablet-body absolute left-[20%] top-[20%] h-[60%] w-[60%] max-w-none" />
      </div>
    </div>
  );
}
