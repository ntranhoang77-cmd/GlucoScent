import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0B4F8A" }}>
        <svg width="180" height="180" viewBox="0 0 32 32">
          <path d="M22.2 10.6a8 8 0 1 0 1.8 5.4h-6.6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="23.4" cy="8.6" r="1.9" fill="#7DD3FC" />
        </svg>
      </div>
    ),
    size,
  );
}
