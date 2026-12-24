import { useEffect } from "react";
import { announceScene } from "@/lib/scrollEngine";
import { at } from "@/lib/scrub";
import { COLOR_SCALE } from "@/lib/site";
import "./story.css";

const LINE = "#d3deea";
/** Lòng bồn cầu, dùng cho cả hình vẽ lẫn khung cắt mặt nước. */
const BOWL = "M284 334 H548 C546 392 500 432 416 432 C332 432 286 392 284 334 Z";
/** Màu nước khớp với mức này trên cột màu ở bước 4. */
const MATCH = 2;

/**
 * Mặt cắt két nước và lòng bồn cầu, kể 4 bước sử dụng bằng một cảnh liền mạch:
 * viên rơi vào góc két → nước xả phủ lòng bồn cầu → chờ phản ứng → so với cột màu.
 * Hoạt ảnh st-* ở story.css, chạy theo tay cuộn; mỗi bước chiếm 1/4 đoạn đường.
 */
export function StoryScene() {
  useEffect(announceScene, []);

  return (
    <svg viewBox="0 0 600 520" className="story-svg" aria-hidden>
      <defs>
        <linearGradient id="st-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9e9fc" />
          <stop offset="1" stopColor="#a5daf8" />
        </linearGradient>
        <linearGradient id="st-white" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e9f0f6" />
        </linearGradient>
        <linearGradient id="st-side" x1="0" x2="1">
          <stop offset="0" stopColor="#e3e9f0" />
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d9e2eb" />
        </linearGradient>
        <clipPath id="st-tank">
          <rect x="70" y="106" width="200" height="166" rx="13" />
        </clipPath>
        <clipPath id="st-bowl">
          <path d={BOWL} />
        </clipPath>
      </defs>

      <ellipse cx="412" cy="501" rx="140" ry="9" fill="#0b2a4a" opacity="0.07" />

      {/* Két nước */}
      <rect x="60" y="96" width="220" height="186" rx="20" fill="url(#st-white)" stroke={LINE} strokeWidth="2" />
      <g clipPath="url(#st-tank)">
        <rect x="70" y="106" width="200" height="166" fill="#f4f9fd" />
        <g className="scrub" style={at("st-tank", 0.38, 0.62)}>
          <path d="M60 136 q20 -5 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V320 H60 Z" fill="url(#st-water)" />
          <path d="M60 136 q20 -5 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#6cc4f4" strokeWidth="2" />
        </g>
        <rect x="222" y="116" width="16" height="148" rx="6" fill="#ffffff" stroke={LINE} strokeWidth="1.5" />
        <rect x="211" y="258" width="38" height="14" rx="5" fill="#c3d1de" />
      </g>
      <rect x="70" y="106" width="200" height="166" rx="13" fill="none" stroke={LINE} strokeWidth="1.5" />

      {/* Gợn nước khi viên chạm mặt nước */}
      <g fill="none" stroke="#38bdf8" strokeWidth="2">
        <ellipse className="scrub st-mid" style={at("st-ripple", 0.07, 0.17)} cx="122" cy="136" rx="44" ry="8" />
        <ellipse className="scrub st-mid" style={at("st-ripple", 0.1, 0.21)} cx="122" cy="136" rx="44" ry="8" />
      </g>

      {/* Viên nén, đúng tỉ lệ 50 × 22 mm, lõi 15 mm */}
      <g className="scrub st-mid" style={at("st-drop", 0.01, 0.17)}>
        <path d="M88 236 V260 A34 10 0 0 0 156 260 V236 Z" fill="url(#st-side)" stroke="#c5d2df" strokeWidth="1.5" />
        <ellipse cx="122" cy="236" rx="34" ry="10" fill="#fbfdff" stroke="#c5d2df" strokeWidth="1.5" />
        <ellipse cx="122" cy="236" rx="10.4" ry="3.2" fill="#d6e0ea" />
      </g>
      <g fill="#ffffff" stroke="#6cc4f4" strokeWidth="1.2">
        {[
          [104, 0.15, 4],
          [131, 0.17, 3],
          [146, 0.19, 4.5],
          [116, 0.2, 3],
        ].map(([x, a, r]) => (
          <circle key={x} className="scrub" style={at("st-bubble", a, a + 0.09)} cx={x} cy="222" r={r} />
        ))}
      </g>

      {/* Nắp két và nút xả */}
      <g className="scrub st-mid" style={at("st-lid", 0.12, 0.24)}>
        <g className="scrub" style={at("st-press", 0.36, 0.4)}>
          <rect x="150" y="69" width="40" height="14" rx="5" fill="#c3d1de" />
        </g>
        <rect x="50" y="78" width="240" height="20" rx="9" fill="url(#st-white)" stroke={LINE} strokeWidth="2" />
      </g>

      {/* Ống dẫn từ két xuống vành bồn cầu */}
      <path d="M230 282 V300 Q230 322 252 322 H290" fill="none" stroke={LINE} strokeWidth="26" />
      <path d="M230 281 V300 Q230 322 252 322 H291" fill="none" stroke="#f4f9fd" strokeWidth="22" />
      <path
        className="scrub"
        style={at("st-flow", 0.385, 0.47)}
        d="M230 276 V300 Q230 322 252 322 H300"
        fill="none"
        stroke="#6cc4f4"
        strokeWidth="13"
        pathLength={1}
        strokeDasharray="1 2"
      />

      {/* Bồn cầu */}
      <path
        d="M262 316 H568 C574 316 577 320 577 327 C577 392 536 430 488 446 L494 486 C495 494 490 500 482 500 H346 C338 500 333 494 334 486 L340 450 C292 432 255 392 255 327 C255 320 256 316 262 316 Z"
        fill="url(#st-white)"
        stroke={LINE}
        strokeWidth="2"
      />
      <g clipPath="url(#st-bowl)">
        <path d={BOWL} fill="#edf4f9" />
        <g className="scrub" style={at("st-bowl", 0.42, 0.56)}>
          <path className="scrub st-tint" style={at("st-tint", 0.6, 0.72)} d="M270 394 q18 -5 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 V450 H270 Z" />
          <path d="M270 394 q18 -5 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0" fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="2" />
        </g>
        <g fill="none" stroke="#38bdf8" strokeWidth="8" strokeLinecap="round" pathLength={1}>
          <path className="scrub" style={at("st-film", 0.4, 0.485)} d="M288 338 C292 392 336 428 416 428" pathLength={1} strokeDasharray="1 2" />
          <path className="scrub" style={at("st-film", 0.4, 0.485)} d="M544 338 C540 392 496 428 416 428" pathLength={1} strokeDasharray="1 2" />
        </g>
      </g>
      <path d={BOWL} fill="none" stroke={LINE} strokeWidth="1.5" />
      <rect x="248" y="299" width="336" height="15" rx="7.5" fill="url(#st-white)" stroke={LINE} strokeWidth="2" />

      {/* Bước 2: đồng hồ 10 phút */}
      <g className="scrub st-mid" style={at("st-show", 0.25, 0.5)}>
        <circle cx="452" cy="142" r="62" fill="#ffffff" stroke={LINE} strokeWidth="2" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M452 90 v7" stroke="#b6c5d4" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${i * 30} 452 142)`} />
        ))}
        <path className="scrub" style={at("st-arc", 0.27, 0.355)} d="M452 105 A37 37 0 0 1 484 123.5" fill="none" stroke="#38bdf8" strokeWidth="9" pathLength={1} strokeDasharray="1 2" />
        <g className="scrub st-hand" style={at("st-hand", 0.27, 0.355)}>
          <path d="M452 142 V102" stroke="#0b4f8a" strokeWidth="4" strokeLinecap="round" />
        </g>
        <circle cx="452" cy="142" r="5" fill="#0b4f8a" />
        <text x="452" y="236" textAnchor="middle" className="st-label">
          10 phút
        </text>
      </g>

      {/* Bước 3: vòng chờ 20–30 giây */}
      <g className="scrub st-mid" style={at("st-show", 0.5, 0.75)}>
        <circle cx="452" cy="150" r="58" fill="#ffffff" stroke="#e3ebf2" strokeWidth="11" />
        <path
          className="scrub"
          style={at("st-arc", 0.52, 0.71)}
          d="M452 92 A58 58 0 1 1 451.9 92"
          fill="none"
          stroke="#0b4f8a"
          strokeWidth="11"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 2"
        />
        <text x="452" y="154" textAnchor="middle" className="st-number">
          20–30
        </text>
        <text x="452" y="175" textAnchor="middle" className="st-unit">
          giây
        </text>
      </g>

      {/* Bước 4: thẻ màu trong hộp */}
      <g className="scrub st-mid" style={at("st-card", 0.76, 0.84)}>
        <rect x="336" y="74" width="238" height="146" rx="18" fill="#0b2a4a" opacity="0.06" />
        <rect x="336" y="68" width="238" height="146" rx="18" fill="#ffffff" stroke={LINE} strokeWidth="2" />
        <text x="354" y="97" className="st-card-title">
          Cột màu đối chiếu
        </text>
        {COLOR_SCALE.map((c) => (
          <rect key={c.level} x={354 + c.level * 41} y="112" width="37" height="80" rx="9" fill={c.hex} stroke="#cbd5e1" strokeWidth="1" />
        ))}
        <g className="scrub" style={at("st-marker", 0.85, 0.94)}>
          <rect x={349.5 + MATCH * 41} y="107.5" width="46" height="89" rx="13" fill="none" stroke="#0b4f8a" strokeWidth="3.5" />
        </g>
      </g>
      <path
        className="scrub"
        style={at("st-link", 0.94, 0.98)}
        d="M454.5 202 V384"
        fill="none"
        stroke="#0b4f8a"
        strokeWidth="2.5"
        strokeDasharray="1 8"
        strokeLinecap="round"
      />
    </svg>
  );
}
