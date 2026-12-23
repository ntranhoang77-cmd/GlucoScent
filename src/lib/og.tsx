import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { COLOR_SCALE } from "@/lib/site";
import { TABLET_SPEC } from "@/lib/tablet";

/**
 * Ảnh chia sẻ mạng xã hội (Open Graph / Zalo / Facebook) 1200×630, dựng lúc build.
 * Phông Plus Jakarta Sans tĩnh (OFL) để hiển thị đúng dấu tiếng Việt.
 */

const ASSET_DIR = join(process.cwd(), "src/assets");

let assets: Promise<[Buffer, Buffer, string]> | null = null;
const loadAssets = () =>
  (assets ??= Promise.all([
    readFile(join(ASSET_DIR, "fonts/PlusJakartaSans-ExtraBold.ttf")),
    readFile(join(ASSET_DIR, "fonts/PlusJakartaSans-SemiBold.ttf")),
    readFile(join(ASSET_DIR, "brand/logo-mark.png")).then((png) => `data:image/png;base64,${png.toString("base64")}`),
  ]));

/** Viên nén nhìn nghiêng từ trên xuống, vẽ đúng tỉ lệ TABLET_SPEC. */
function TabletArt() {
  const rx = 160;
  const ry = 66;
  const core = TABLET_SPEC.innerDiameterMm / TABLET_SPEC.outerDiameterMm;
  const h = Math.round(2 * rx * (TABLET_SPEC.heightMm / TABLET_SPEC.outerDiameterMm) * Math.sqrt(1 - (ry / rx) ** 2));
  const top = Math.round(180 - h / 2);
  return (
    <svg width="400" height="360" viewBox="0 0 400 360">
      <defs>
        <linearGradient id="side" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#E2E8EF" />
          <stop offset="0.45" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D9E1EA" />
        </linearGradient>
        <radialGradient id="shadow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#0B2A4A" stopOpacity="0.22" />
          <stop offset="1" stopColor="#0B2A4A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="core" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#C9D3DE" />
          <stop offset="1" stopColor="#EEF2F6" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy={top + h + ry - 2} rx="170" ry="30" fill="url(#shadow)" />
      <path d={`M40 ${top} v${h} c0 40 72 66 160 66 s160 -26 160 -66 V${top}`} fill="url(#side)" stroke="#DBE3EC" strokeWidth="2" />
      <ellipse cx="200" cy={top} rx={rx} ry={ry} fill="#F6F8FA" stroke="#DBE3EC" strokeWidth="2" />
      <ellipse cx="200" cy={top} rx={rx * core} ry={ry * core} fill="url(#core)" />
    </svg>
  );
}

export async function renderOgImage({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  const [extraBold, semiBold, logoMark] = await loadAssets();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          padding: "60px 72px",
          fontFamily: "Jakarta",
          background: "linear-gradient(135deg, #FFFFFF 0%, #F0F9FF 55%, #E0F2FE 100%)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 660, height: "100%" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh trong ImageResponse */}
            <img src={logoMark} width={64} height={64} alt="" style={{ borderRadius: 999 }} />
            <div style={{ display: "flex", marginLeft: 16, fontSize: 34, fontWeight: 800, color: "#0F172A", letterSpacing: -0.5 }}>
              Gluco<span style={{ color: "#0B4F8A" }}>Scent</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              marginTop: 44,
              padding: "8px 18px",
              borderRadius: 999,
              background: "#E0F2FE",
              border: "1px solid #BAE6FD",
              color: "#0B4F8A",
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            {eyebrow}
          </div>

          <div style={{ display: "flex", marginTop: 22, fontSize: 62, lineHeight: 1.1, fontWeight: 800, color: "#0F172A", letterSpacing: -2 }}>
            {title}
          </div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 26, lineHeight: 1.45, fontWeight: 600, color: "#475569" }}>
            {subtitle}
          </div>

          <div style={{ display: "flex", alignItems: "center", marginTop: "auto", width: 1056 }}>
            {COLOR_SCALE.map((c) => (
              <div
                key={c.hex}
                style={{ width: 48, height: 18, marginRight: 6, borderRadius: 6, background: c.hex, border: "1px solid #CBD5E1" }}
              />
            ))}
            <div style={{ display: "flex", marginLeft: 14, fontSize: 18, fontWeight: 600, color: "#64748B" }}>
              Tầm soát cảnh báo sớm ban đầu · Không thay thế chẩn đoán
            </div>
          </div>
        </div>

        <div style={{ position: "absolute", right: 48, top: 120, display: "flex" }}>
          <TabletArt />
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Jakarta", data: extraBold, weight: 800, style: "normal" },
        { name: "Jakarta", data: semiBold, weight: 600, style: "normal" },
      ],
    },
  );
}
