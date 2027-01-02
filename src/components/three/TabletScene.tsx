"use client";

import { Line, OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ComponentRef, type RefObject } from "react";
import * as THREE from "three";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { HaloRing } from "./HaloRing";
import { ProductBox } from "./ProductBox";
import { LabelProjector, type LabelAnchor } from "./sceneLabels";
import { StudioLights } from "./StudioLights";
import { TABLET_DIMENSIONS, TABLET_SPEC, createGrainTexture, createSpeckleTexture, createTabletGeometry } from "./tabletGeometry";

type LineRef = ComponentRef<typeof Line>;
type Vec3 = [number, number, number];

const R = TABLET_DIMENSIONS.outerRadius;
const r = TABLET_DIMENSIONS.innerRadius;
const H = TABLET_DIMENSIONS.height / 2;

/** Đường kích thước tối giản (tọa độ trong hệ của viên nén). */
const DIM_Y = -H - 1.4;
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

/** Góc nhìn dọc (độ). Hẹp như ống kính dài để hộp và viên không bị méo phối cảnh. */
export const CAMERA_FOV = 22;
/** Vị trí camera mặc định: lùi vừa đủ để viên nén luôn chiếm cỡ khung như nhau. */
const REACH = (1.85 * R) / Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
export const CAMERA_POSITION: Vec3 = [0, 0.147 * REACH, 0.989 * REACH];
const CAMERA_DISTANCE = Math.hypot(...CAMERA_POSITION);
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

export const LABELS: Array<{ position: Vec3; text: string; sub: string; align: "center" | "left" | "right" }> = [
  { position: [0, DIM_Y - 0.55, 0], text: `Ø ${TABLET_SPEC.outerDiameterMm} mm`, sub: "Đường kính ngoài", align: "center" },
  { position: [DIM_X + 0.45, 0, 0], text: `${TABLET_SPEC.heightMm} mm`, sub: "Chiều cao", align: "left" },
  { position: [0, H + 1.55, 0], text: `Ø ${TABLET_SPEC.innerDiameterMm} mm`, sub: "Lõi rỗng", align: "center" },
  { position: [-R - 0.3, H + 0.9, 0], text: `~${TABLET_SPEC.weightG} g`, sub: "Khối lượng", align: "right" },
];

/** Tư thế của viên nén: vị trí, cỡ, hướng. */
type Pose = { at: THREE.Vector3; scale: number; turn: THREE.Quaternion };
type Ring = { at: Vec3; radius: number };
const euler = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

/** Lúc xem thông số: viên đứng giữa khung, gần như nhìn ngang. */
const SPEC_POSE: Pose = { at: new THREE.Vector3(), scale: 1, turn: euler(0.34, 0, 0) };
/** Chỉ có viên nén (trang Cơ chế sản phẩm). */
const ALONE_POSE: Pose = { at: new THREE.Vector3(), scale: 1, turn: euler(0.62, 0, -0.2) };

/*
  Cảnh có hộp (trang chủ): góc hộp và chỗ đứng của viên đo từ chính hình trong video giới thiệu.
  Số đo lấy theo hướng nhìn thẳng của camera, nên cả cảnh ngả theo camera một góc PITCH.
*/
const PITCH = -Math.atan2(CAMERA_POSITION[1], CAMERA_POSITION[2]);
const PRODUCT_SCALE = 0.79;
const BOX_AT = new THREE.Vector3(-1.5, 0.66, 0);
const BOX_TURN: Vec3 = [0.2, 0.47, 0.145];
const RING_TURN: Vec3 = [0.33, 0, 0.15];
const BOX_RING: Ring = { at: [-0.05, -0.72, 0], radius: 4.9 };
const ALONE_RING: Ring = { at: [0, -0.6, 0], radius: 4.1 };
const BESIDE_BOX_POSE: Pose = {
  at: new THREE.Vector3(2.55, -1.0, 1.5).applyEuler(new THREE.Euler(PITCH, 0, 0)),
  scale: PRODUCT_SCALE * 0.98,
  turn: new THREE.Quaternion()
    .setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.25, 0.42, 0.87).normalize())
    .premultiply(euler(PITCH, 0, 0)),
};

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

type TabletSceneProps = {
  showSpecs: boolean;
  /** Đặt viên nén cạnh hộp; không có thì viên đứng riêng. Cả hai đều ở trong vòng sáng. */
  withBox?: boolean;
  labelEls: RefObject<Array<HTMLElement | null>>;
};

export function TabletScene({ showSpecs, withBox = false, labelEls }: TabletSceneProps) {
  const geometry = useMemo(() => createTabletGeometry(), []);
  const speckles = useMemo(() => createSpeckleTexture(), []);
  const grain = useMemo(() => createGrainTexture(), []);
  useEffect(
    () => () => {
      geometry.dispose();
      speckles?.dispose();
      grain?.dispose();
    },
    [geometry, speckles, grain],
  );

  const rigRef = useRef<THREE.Group>(null);
  const tabletRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const boxRef = useRef<THREE.Group>(null);
  const dimsRef = useRef<THREE.Group>(null);
  const lineRefs = useRef<Array<LineRef | null>>([]);
  const progress = useRef(showSpecs ? 1 : 0);
  /** Hộp và vòng sáng mờ đi khi xem thông số. */
  const around = useRef(showSpecs ? 0 : 1);
  /** Vòng sáng còn mờ thêm khi xoay ra sau: nhìn từ đó vòng cắt ngang mặt hộp. */
  const halo = useRef(around.current);
  const clock = useRef(0);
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
  const turn = useMemo(() => new THREE.Quaternion(), []);
  const tip = useMemo(() => new THREE.Euler(), []);
  const rest = withBox ? BESIDE_BOX_POSE : ALONE_POSE;
  const ring = withBox ? BOX_RING : ALONE_RING;

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    progress.current = THREE.MathUtils.damp(progress.current, showSpecs ? 1 : 0, 5, dt);
    const p = progress.current;
    around.current = THREE.MathUtils.smoothstep(1 - p, 0.35, 0.95);
    halo.current = around.current * (withBox ? THREE.MathUtils.smoothstep(camera.position.z / camera.position.length(), 0.15, 0.7) : 1);
    clock.current += dt;
    const t = clock.current;
    // Lắc nhẹ dần lên từ đúng tư thế của ảnh chờ, để lúc đổi từ ảnh sang 3D không bị nhảy.
    const alive = reduceMotion ? 0 : Math.min(1, t / 2.2) * (1 - 0.75 * p);

    // Theo tay cuộn: viên ở thấp thì thấy nhiều mặt trên, ở cao thì thấy cạnh bên (như nhìn vật thật); cuộn nhanh thì quay thêm.
    let push = 0;
    if (!reduceMotion) {
      const box = canvas.getBoundingClientRect();
      const moved = lastTop.current === null ? 0 : lastTop.current - box.top;
      lastTop.current = box.top;
      const height = THREE.MathUtils.clamp((box.top + box.height / 2) / window.innerHeight - 0.5, -0.6, 0.6);
      lean.current = THREE.MathUtils.damp(lean.current, height * (withBox ? 0.35 : 0.7) * (1 - p), 7, dt);
      push = THREE.MathUtils.clamp(moved * 0.0035, -0.1, 0.1) * (1 - p);
    }
    if (spinRef.current) spinRef.current.rotation.y += reduceMotion ? 0 : dt * THREE.MathUtils.lerp(withBox ? 0.3 : 0.4, 0.1, p) + push;

    if (tabletRef.current) {
      const tablet = tabletRef.current;
      tablet.quaternion.slerpQuaternions(rest.turn, SPEC_POSE.turn, p);
      tip.set(lean.current + Math.sin(t * 0.63) * 0.045 * alive, 0, Math.sin(t * 0.81) * 0.05 * alive);
      tablet.quaternion.premultiply(turn.setFromEuler(tip));
      tablet.position.lerpVectors(rest.at, SPEC_POSE.at, p);
      tablet.position.y += Math.sin(t * 0.95) * 0.13 * alive;
      tablet.scale.setScalar(THREE.MathUtils.lerp(rest.scale, SPEC_POSE.scale, p));
    }
    if (boxRef.current) {
      const box = boxRef.current;
      box.visible = around.current > 0.004;
      box.position.set(BOX_AT.x - 2.6 * p, BOX_AT.y + 0.3 * p + Math.sin(t * 0.7 + 0.4) * 0.07 * alive - Math.sin(0.4) * 0.07 * alive, BOX_AT.z - 4 * p);
      box.rotation.set(BOX_TURN[0] + lean.current * 0.6, BOX_TURN[1] + Math.sin(t * 0.45) * 0.07 * alive - 0.5 * p, BOX_TURN[2]);
    }
    if (rigRef.current) {
      // Rê chuột tới đâu cả cảnh nghiêng nhẹ theo tới đó
      const k = reduceMotion ? 0 : 1 - p;
      rigRef.current.rotation.y = THREE.MathUtils.damp(rigRef.current.rotation.y, pointer.x * 0.12 * k, 4, dt);
      rigRef.current.rotation.x = THREE.MathUtils.damp(rigRef.current.rotation.x, -pointer.y * 0.06 * k, 4, dt);
    }
    if (dimsRef.current && tabletRef.current) {
      // Các đường kích thước luôn quay mặt về phía người xem (viên nén đối xứng trục).
      tmp.copy(camera.position);
      tabletRef.current.worldToLocal(tmp);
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
      <StudioLights water />
      <group ref={rigRef}>
        <group rotation-x={PITCH}>
          {withBox && (
            <group ref={boxRef} name="hop" position={BOX_AT} rotation={BOX_TURN} scale={PRODUCT_SCALE}>
              <ProductBox opacity={around} />
            </group>
          )}
          <group name="vong" position={ring.at} rotation={RING_TURN} scale={ring.radius}>
            <HaloRing opacity={halo} still={reduceMotion} />
          </group>
        </group>

        <group ref={tabletRef} name="vien" position={rest.at} quaternion={rest.turn} scale={rest.scale}>
          <group ref={spinRef}>
            {/* Vẽ sau vòng sáng: vòng luôn luồn phía sau viên nén, như trên hình sản phẩm */}
            <mesh geometry={geometry} renderOrder={2}>
              <meshPhysicalMaterial
                color="#F7F8F9"
                vertexColors
                map={speckles ?? undefined}
                roughness={0.82}
                metalness={0}
                bumpMap={grain ?? undefined}
                bumpScale={1.6}
                sheen={0.25}
                sheenRoughness={0.9}
                sheenColor="#ffffff"
                envMapIntensity={0.5}
                transparent
              />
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
                renderOrder={3}
              />
            ))}
          </group>
        </group>
      </group>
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
