"use client";

import { ContactShadows, Float, Line, OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Rotate3d, Ruler } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ComponentRef, type RefObject } from "react";
import * as THREE from "three";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { CanvasShell } from "./CanvasShell";
import { LabelProjector, SceneLabelLayer, type LabelAnchor } from "./sceneLabels";
import { StudioLights } from "./StudioLights";
import {
  TABLET_DIMENSIONS,
  TABLET_SPEC,
  createEmbossGeometry,
  createGrainTexture,
  createTabletGeometry,
} from "./tabletGeometry";

type LineRef = ComponentRef<typeof Line>;
type Vec3 = [number, number, number];

const R = TABLET_DIMENSIONS.outerRadius;
const r = TABLET_DIMENSIONS.innerRadius;
const H = TABLET_DIMENSIONS.height / 2;

/** Đường kích thước tối giản (tọa độ trong hệ của viên nén). */
const DIM_Y = -H - 0.8;
const DIM_X = R + 0.8;
const DIMENSION_LINES: Vec3[][] = [
  // Đường kính ngoài
  [[-R, DIM_Y, 0], [R, DIM_Y, 0]],
  [[-R, DIM_Y - 0.2, 0], [-R, DIM_Y + 0.2, 0]],
  [[R, DIM_Y - 0.2, 0], [R, DIM_Y + 0.2, 0]],
  [[-R, -H - 0.15, 0], [-R, DIM_Y - 0.3, 0]],
  [[R, -H - 0.15, 0], [R, DIM_Y - 0.3, 0]],
  // Chiều cao
  [[DIM_X, -H, 0], [DIM_X, H, 0]],
  [[DIM_X - 0.2, -H, 0], [DIM_X + 0.2, -H, 0]],
  [[DIM_X - 0.2, H, 0], [DIM_X + 0.2, H, 0]],
  [[R + 0.15, H, 0], [DIM_X + 0.3, H, 0]],
  [[R + 0.15, -H, 0], [DIM_X + 0.3, -H, 0]],
  // Lõi rỗng
  [[-r, H + 0.03, 0], [r, H + 0.03, 0]],
  [[-r, H - 0.12, 0], [-r, H + 0.18, 0]],
  [[r, H - 0.12, 0], [r, H + 0.18, 0]],
  [[0, H + 0.03, 0], [0, H + 1.25, 0]],
];

/** Vị trí camera mặc định (tỉ lệ theo bán kính viên nén để viên luôn chiếm cỡ khung như nhau), góc nhìn dọc (độ). */
const CAMERA_POSITION: Vec3 = [0, 0.89 * R, 5.97 * R];
const CAMERA_DISTANCE = Math.hypot(...CAMERA_POSITION);
const CAMERA_FOV = 34;
/** Biên ngang xa nhất của nhãn thông số (đơn vị cảnh) + bề rộng ước tính của nhãn (px). */
const LABEL_REACH = DIM_X + 0.45;
const LABEL_WIDTH_PX = 84;

/**
 * Khoảng cách camera cần để nhãn hai bên không tràn khung trên màn hình hẹp.
 * Trên khung rộng (desktop) kết quả ≈ khoảng cách mặc định.
 */
function fitDistance(widthPx: number, aspect: number) {
  const usable = Math.max(0.42, 1 - (2 * (LABEL_WIDTH_PX + 10)) / widthPx);
  const halfWidthWorld = LABEL_REACH / usable;
  const d = halfWidthWorld / (Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2)) * aspect);
  return THREE.MathUtils.clamp(d, CAMERA_DISTANCE, CAMERA_DISTANCE * 1.5);
}

const LABELS: Array<{ position: Vec3; text: string; sub: string; align: "center" | "left" | "right" }> = [
  { position: [0, DIM_Y - 0.55, 0], text: `Ø ${TABLET_SPEC.outerDiameterMm} mm`, sub: "Đường kính ngoài", align: "center" },
  { position: [DIM_X + 0.45, 0, 0], text: `${TABLET_SPEC.heightMm} mm`, sub: "Chiều cao", align: "left" },
  { position: [0, H + 1.55, 0], text: `Ø ${TABLET_SPEC.innerDiameterMm} mm`, sub: "Lõi rỗng", align: "center" },
  { position: [-R - 0.3, H + 0.9, 0], text: `~${TABLET_SPEC.weightG} g`, sub: "Khối lượng", align: "right" },
];

function TouchScrollFix() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    // Cho phép vuốt dọc để cuộn trang trên điện thoại, vuốt ngang để xoay mô hình.
    const id = requestAnimationFrame(() => {
      gl.domElement.style.touchAction = "pan-y";
    });
    return () => cancelAnimationFrame(id);
  }, [gl]);
  return null;
}

function TabletScene({
  showSpecs,
  labelEls,
}: {
  showSpecs: boolean;
  labelEls: RefObject<Array<HTMLElement | null>>;
}) {
  const geometry = useMemo(() => createTabletGeometry(), []);
  const emboss = useMemo(() => createEmbossGeometry(), []);
  const grain = useMemo(() => createGrainTexture(), []);
  useEffect(
    () => () => {
      geometry.dispose();
      emboss.dispose();
      grain?.dispose();
    },
    [geometry, emboss, grain],
  );

  const tiltRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const dimsRef = useRef<THREE.Group>(null);
  const lineRefs = useRef<Array<LineRef | null>>([]);
  const progress = useRef(showSpecs ? 1 : 0);
  // Tôn trọng cài đặt "giảm chuyển động" của hệ điều hành: dừng tự xoay & lơ lửng.
  const reduceMotion = useReducedMotion();
  const labelAnchors = useMemo<LabelAnchor[]>(
    () => LABELS.map((l) => ({ object: dimsRef, position: l.position, align: l.align, opacity: () => progress.current })),
    [],
  );
  const camera = useThree((s) => s.camera);
  const canvas = useThree((s) => s.gl.domElement);
  const size = useThree((s) => s.size);
  const lean = useRef(0);
  const lastTop = useRef<number | null>(null);
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3 } | null;
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const offset = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    progress.current = THREE.MathUtils.damp(progress.current, showSpecs ? 1 : 0, 5, dt);
    const p = progress.current;

    // Theo tay cuộn: viên ở thấp thì thấy nhiều mặt trên, ở cao thì thấy cạnh bên (như nhìn vật thật); cuộn nhanh thì quay thêm.
    if (!reduceMotion) {
      const box = canvas.getBoundingClientRect();
      const moved = lastTop.current === null ? 0 : lastTop.current - box.top;
      lastTop.current = box.top;
      const height = THREE.MathUtils.clamp((box.top + box.height / 2) / window.innerHeight - 0.5, -0.6, 0.6);
      lean.current = THREE.MathUtils.damp(lean.current, height * 0.7 * (1 - p), 7, dt);
      const push = THREE.MathUtils.clamp(moved * 0.0035, -0.1, 0.1) * (1 - p);
      if (spinRef.current) spinRef.current.rotation.y += dt * THREE.MathUtils.lerp(0.4, 0.1, p) + push;
    }
    if (tiltRef.current) {
      tiltRef.current.rotation.x = THREE.MathUtils.lerp(0.62, 0.34, p) + lean.current;
      tiltRef.current.rotation.z = THREE.MathUtils.lerp(-0.2, 0, p);
    }
    if (dimsRef.current && tiltRef.current) {
      // Các đường kích thước luôn quay mặt về phía người xem (viên nén đối xứng trục).
      tmp.copy(camera.position);
      tiltRef.current.worldToLocal(tmp);
      dimsRef.current.rotation.y = Math.atan2(tmp.x, tmp.z);
      dimsRef.current.visible = p > 0.01;
    }
    for (const line of lineRefs.current) {
      if (line) line.material.opacity = 0.85 * p;
    }

    // Lùi camera ra khi hiện thông số trên khung hẹp để nhãn có chỗ (giữ nguyên hướng nhìn).
    if (size.width > 0 && size.height > 0) {
      const desired = THREE.MathUtils.lerp(CAMERA_DISTANCE, fitDistance(size.width, size.width / size.height), p);
      const target = controls?.target;
      offset.copy(camera.position);
      if (target) offset.sub(target);
      if (Math.abs(offset.length() - desired) > 1e-3) {
        offset.setLength(desired);
        camera.position.copy(offset);
        if (target) camera.position.add(target);
      }
    }
  });

  return (
    <>
      <StudioLights />
      <Float
        speed={reduceMotion ? 0 : 1.3}
        rotationIntensity={reduceMotion ? 0 : showSpecs ? 0.05 : 0.18}
        floatIntensity={reduceMotion ? 0 : showSpecs ? 0.15 : 0.45}
      >
        <group ref={tiltRef}>
          <group ref={spinRef}>
            <mesh geometry={geometry}>
              <meshPhysicalMaterial
                color="#F6F8FA"
                roughness={0.72}
                metalness={0.02}
                bumpMap={grain ?? undefined}
                bumpScale={0.35}
                sheen={0.35}
                sheenRoughness={0.85}
                sheenColor="#ffffff"
                envMapIntensity={0.75}
              />
            </mesh>
            <mesh geometry={emboss} position={[0, H + 0.012, (R + r) / 2]}>
              <meshPhysicalMaterial color="#F3F6F9" roughness={0.6} metalness={0.02} envMapIntensity={0.75} />
            </mesh>
          </group>

          <group ref={dimsRef} visible={false}>
            {DIMENSION_LINES.map((points, i) => (
              <Line
                key={i}
                ref={(el) => {
                  lineRefs.current[i] = el;
                }}
                points={points}
                color="#0284C7"
                lineWidth={i >= 13 ? 1 : 1.4}
                dashed={i === 3 || i === 4 || i === 8 || i === 9 || i === 13}
                dashSize={0.12}
                gapSize={0.08}
                transparent
                depthTest={false}
                toneMapped={false}
              />
            ))}
          </group>
        </group>
      </Float>
      <ContactShadows key={showSpecs ? "specs" : "plain"} frames={90} position={[0, -H - 1.7, 0]} opacity={0.3} scale={16} blur={2.8} far={6} resolution={512} color="#0b2a4a" />
      <OrbitControls
        makeDefault
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.7}
        minPolarAngle={Math.PI * 0.18}
        maxPolarAngle={Math.PI * 0.64}
      />
      <LabelProjector anchors={labelAnchors} elements={labelEls} />
      <TouchScrollFix />
    </>
  );
}

function TabletFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <svg viewBox="0 0 240 200" className="w-2/3 max-w-xs" aria-hidden>
        <defs>
          <linearGradient id="tb-side" x1="0" x2="1">
            <stop offset="0" stopColor="#e6ebf1" />
            <stop offset="0.5" stopColor="#ffffff" />
            <stop offset="1" stopColor="#dfe6ee" />
          </linearGradient>
        </defs>
        <ellipse cx="120" cy="170" rx="92" ry="14" fill="#0b2a4a" opacity="0.08" />
        <path d="M30 80v50c0 20 40 36 90 36s90-16 90-36V80" fill="url(#tb-side)" stroke="#dbe3ec" />
        <ellipse cx="120" cy="80" rx="90" ry="36" fill="#f6f8fa" stroke="#dbe3ec" />
        <ellipse cx="120" cy="80" rx="30" ry="12" fill="#e3e9f0" />
      </svg>
    </div>
  );
}

type Props = {
  className?: string;
  defaultShowSpecs?: boolean;
  onReady?: () => void;
};

/** Mô hình 3D viên nén GlucoScent: trụ rỗng lõi, kích thước theo TABLET_SPEC (src/lib/tablet.ts). */
export default function GlucoScentTablet3D({ className, defaultShowSpecs = false, onReady }: Props) {
  const [showSpecs, setShowSpecs] = useState(defaultShowSpecs);
  const labelEls = useRef<Array<HTMLElement | null>>([]);

  return (
    <div className={cn("relative h-full w-full", className)}>
      <CanvasShell
        label="Mô hình 3D viên nén GlucoScent hình trụ rỗng lõi, có thể kéo để xoay"
        camera={{ position: CAMERA_POSITION, fov: CAMERA_FOV, near: 0.1, far: 100 }}
        fallback={<TabletFallback />}
        onReady={onReady}
      >
        <TabletScene showSpecs={showSpecs} labelEls={labelEls} />
      </CanvasShell>

      <SceneLabelLayer elements={labelEls}>
        {LABELS.map((label) => (
          <span
            key={label.sub}
            className="block select-none whitespace-nowrap rounded-xl border border-sky-200/90 bg-white/92 px-2.5 py-1.5 shadow-sm backdrop-blur"
          >
            <span className="block text-[10px] font-medium leading-none text-slate-500">{label.sub}</span>
            <span className="mt-1 block text-[13px] font-bold leading-none text-brand">{label.text}</span>
          </span>
        ))}
      </SceneLabelLayer>

      <p className="sr-only">
        Thông số: đường kính ngoài {TABLET_SPEC.outerDiameterMm} mm, lõi rỗng {TABLET_SPEC.innerDiameterMm} mm,
        chiều cao {TABLET_SPEC.heightMm} mm, khối lượng khoảng {TABLET_SPEC.weightG} g.
      </p>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-3 sm:p-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-xs font-medium text-ink-soft shadow-sm backdrop-blur">
          <Rotate3d className="h-3.5 w-3.5 text-accent" aria-hidden />
          Kéo để xoay 360°
        </span>
        <button
          type="button"
          onClick={() => setShowSpecs((v) => !v)}
          aria-pressed={showSpecs}
          className={cn(
            "pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold shadow-sm backdrop-blur transition",
            showSpecs
              ? "border-brand bg-brand text-white hover:bg-brand-deep"
              : "border-slate-200/80 bg-white/90 text-brand hover:border-sky-300",
          )}
        >
          <Ruler className="h-4 w-4" aria-hidden />
          {showSpecs ? "Ẩn thông số kỹ thuật" : "Xem thông số kỹ thuật"}
        </button>
      </div>
    </div>
  );
}
