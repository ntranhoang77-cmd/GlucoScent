import { useId } from "react";

type Ellipse = { cx: number; cy: number; rx: number; ry: number; transform: string };
const ellipse = (cx: number, cy: number, rx: number, ry: number, turn: number): Ellipse => ({ cx, cy, rx, ry, transform: `rotate(${turn} ${cx} ${cy})` });

/** Hình chiếu của vòng sáng 3D (HaloRing.tsx) lên khung ảnh: cảnh có hộp (7 : 6) và cảnh chỉ có viên nén (vuông). */
const SCENES = {
  box: {
    viewBox: "0 0 1400 1200",
    ring: ellipse(699.8, 737.9, 648.2, 230.3, -9.23),
    outer: ellipse(700.5, 743.2, 685.4, 244, -9.23),
    iris: [14, 960],
    spark: [270, 930, 330],
  },
  tablet: {
    viewBox: "0 0 1200 1200",
    ring: ellipse(604.5, 708.2, 539.2, 188, -9.16),
    outer: ellipse(605, 711.7, 569.7, 199, -9.16),
    iris: [35, 820],
    spark: [246, 866, 275],
  },
} as const;

/** Quầng sáng dựng từ nhiều nét mờ chồng lên nhau: [bề dày tính bằng px, độ đậm]. Không dùng bộ lọc làm mờ cho nhẹ máy. */
const GLOW = [
  [30, 0.05],
  [18, 0.07],
  [10, 0.12],
  [5.5, 0.2],
  [3.4, 0.32],
] as const;

/** Vòng sáng quanh sản phẩm, vẽ bằng nét vector để hiện ngay trước khi mô hình 3D mở ra. */
export function Halo({ scene }: { scene: keyof typeof SCENES }) {
  const { viewBox, ring, outer, iris, spark } = SCENES[scene];
  const id = useId();
  const [shadeId, irisId, sparkId] = ["shade", "iris", "spark"].map((name) => `${id}${name}`);
  return (
    <svg viewBox={viewBox} fill="none" className="absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <radialGradient id={shadeId}>
          <stop offset="0" stopColor="#0d4da8" stopOpacity="0.3" />
          <stop offset="0.5" stopColor="#0d4da8" stopOpacity="0.11" />
          <stop offset="1" stopColor="#0d4da8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={irisId} gradientUnits="userSpaceOnUse" x1={iris[0]} y1="0" x2={iris[1]} y2="0">
          <stop offset="0.06" stopColor="#f26bdc" />
          <stop offset="0.5" stopColor="#a578ff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#9a6bff" stopOpacity="0" />
        </linearGradient>
        {/* Đốm sáng đang chạy trên vòng, dừng ở đúng chỗ mô hình 3D sẽ bắt đầu */}
        <radialGradient id={sparkId} gradientUnits="userSpaceOnUse" cx={spark[0]} cy={spark[1]} r={spark[2]}>
          <stop offset="0" stopColor="#219eff" />
          <stop offset="1" stopColor="#219eff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse {...ring} fill={`url(#${shadeId})`} />
      <g stroke={`url(#${irisId})`}>
        {GLOW.map(([width, opacity]) => (
          <ellipse key={width} {...outer} strokeWidth={width * 0.8} strokeOpacity={opacity} vectorEffect="non-scaling-stroke" />
        ))}
        <ellipse {...outer} strokeWidth="1.2" strokeOpacity="0.8" vectorEffect="non-scaling-stroke" />
      </g>
      {["#219eff", `url(#${sparkId})`].map((stroke) => (
        <g key={stroke} stroke={stroke}>
          {GLOW.map(([width, opacity]) => (
            <ellipse key={width} {...ring} strokeWidth={width} strokeOpacity={opacity} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      ))}
      <ellipse {...ring} stroke="#f2feff" strokeWidth="1.9" strokeOpacity="0.86" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
