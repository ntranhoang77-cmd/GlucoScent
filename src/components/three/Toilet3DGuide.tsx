"use client";

import { ContactShadows, OrbitControls, RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { COLOR_SCALE } from "@/lib/site";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { CanvasShell } from "./CanvasShell";
import { LabelProjector, SceneLabelLayer, type LabelAnchor } from "./sceneLabels";
import { StudioLights } from "./StudioLights";
import { TABLET_DIMENSIONS, createSpeckleTexture, createTabletGeometry } from "./tabletGeometry";
import {
  TIMELINE,
  easeIn,
  easeInOut,
  easeOut,
  segment,
  type GuideStep,
  type StepClock,
} from "./guideTimeline";
import {
  TOILET,
  createBowlGeometry,
  createFloorTexture,
  createPedestalGeometry,
  createSeatGeometry,
} from "./toiletGeometry";
import { createCoatMaterial, createWaterMaterial } from "./waterShaders";

type OrbitRef = ComponentRef<typeof OrbitControls>;

const preset = (target: [number, number, number], offset: [number, number, number]) => {
  const t = new THREE.Vector3(...target);
  return { target: t, pos: t.clone().add(new THREE.Vector3(...offset)) };
};

const CAMERA_PRESETS: Record<GuideStep, { pos: THREE.Vector3; target: THREE.Vector3 }> = {
  // Bước 1: trọn két nước + nắp đang nhấc.
  1: preset([0, 6.0, -1.3], [4.7, 5.8, 9.9]),
  // Bước 2: cao hơn để thấy cả nút xả lẫn lòng bồn được phủ lớp enzym.
  2: preset([0, 4.75, -0.2], [4.8, 8.3, 9.2]),
  // Bước 3–4: nhìn gần như từ trên xuống để thấy trọn mặt nước (vành trước không che).
  3: preset([0, 2.5, 1.25], [0.5, 10.2, 2.6]),
  4: preset([0, 2.45, 1.3], [-0.35, 10.1, 2.5]),
};

const C = TOILET.cistern;
const INNER_FLOOR = -C.h / 2 + 0.1;
const WATER_FULL = 2.2;
const TABLET_SCALE = 0.125; // 1 unit viên nén = 10 mm; cảnh = 10 cm → 0.1 (phóng nhẹ ×1.25 để dễ quan sát)
const TABLET_HALF_H = (TABLET_DIMENSIONS.height / 2) * TABLET_SCALE;
const TABLET_REST = new THREE.Vector3(1.2, INNER_FLOOR + TABLET_HALF_H, 0.1);
const TABLET_START_Y = 2.35;
const BUBBLE_COUNT = 18;

const CLEAR_WATER = new THREE.Color("#eef6fa");
const SCALE_COLORS = COLOR_SCALE.map((c) => new THREE.Color(c.hex));

function useDisposable<T extends { dispose: () => void }>(factory: () => T) {
  const value = useMemo(factory, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

function CameraRig({
  step,
  resetViewKey,
  controls,
}: {
  step: GuideStep;
  resetViewKey: number;
  controls: RefObject<OrbitRef | null>;
}) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const animating = useRef(true);
  const placed = useRef(false);
  const goal = useMemo(() => new THREE.Vector3(), []);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    animating.current = true;
  }, [step, resetViewKey]);

  useEffect(() => {
    const ctrl = controls.current;
    if (!ctrl) return;
    const stop = () => {
      animating.current = false;
    };
    ctrl.addEventListener("start", stop);
    return () => ctrl.removeEventListener("start", stop);
  }, [controls]);

  useFrame((_, delta) => {
    const ctrl = controls.current;
    if (!animating.current || !ctrl) return;
    const preset = CAMERA_PRESETS[step];
    const aspect = size.width / Math.max(size.height, 1);
    const k = aspect < 0.9 ? 1.42 : aspect < 1.2 ? 1.2 : 1;
    goal.copy(preset.pos).sub(preset.target).multiplyScalar(k).add(preset.target);
    // Giảm chuyển động → chuyển góc nhìn tức thì thay vì bay camera.
    // Khung hình đầu đặt thẳng vào góc nhìn của bước (khớp với ảnh chờ), sau đó mới lướt êm.
    const a = reduceMotion || !placed.current ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 2.4);
    placed.current = true;
    camera.position.lerp(goal, a);
    ctrl.target.lerp(preset.target, a);
    ctrl.update();
    if (camera.position.distanceToSquared(goal) < 1e-4 && ctrl.target.distanceToSquared(preset.target) < 1e-4) {
      animating.current = false;
    }
  });

  return null;
}

type SceneProps = {
  step: GuideStep;
  level: number;
  clock: RefObject<StepClock>;
  resetViewKey: number;
};

const LABEL_TEXT = ["Ống xả", "Viên nén ở góc két", "Nhấn xả nước"] as const;

function ToiletScene({
  step,
  level,
  clock,
  resetViewKey,
  labelEls,
}: SceneProps & { labelEls: RefObject<Array<HTMLElement | null>> }) {
  const controls = useRef<OrbitRef>(null);

  // ---------- Geometry & materials ----------
  const pedestalGeo = useDisposable(createPedestalGeometry);
  const bowlGeo = useDisposable(() => createBowlGeometry(1));
  const coatGeo = useDisposable(() => createBowlGeometry(0.985));
  const seatGeo = useDisposable(createSeatGeometry);
  const tabletGeo = useDisposable(() => createTabletGeometry(TABLET_SCALE));
  const speckles = useMemo(() => createSpeckleTexture(), []);
  useEffect(() => () => speckles?.dispose(), [speckles]);
  const waterDiscGeo = useDisposable(() => {
    const g = new THREE.CircleGeometry(1, 96);
    g.rotateX(-Math.PI / 2);
    return g;
  });
  const tankWaterTopGeo = useDisposable(() => {
    const g = new THREE.PlaneGeometry(C.w - 0.3, C.d - 0.3);
    g.rotateX(-Math.PI / 2);
    return g;
  });
  const outlineGeo = useDisposable(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(C.w + 0.01, C.h + 0.01, C.d + 0.01)));
  const floorTex = useMemo(createFloorTexture, []);
  useEffect(() => () => floorTex?.dispose(), [floorTex]);

  const porcelain = useDisposable(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        roughness: 0.16,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.05,
      }),
  );
  const bowlMat = useDisposable(() => {
    const m = porcelain.clone();
    m.side = THREE.DoubleSide;
    return m;
  });
  const cisternMat = useDisposable(() => {
    const m = porcelain.clone();
    m.transparent = true;
    return m;
  });
  const outlineMat = useDisposable(
    () => new THREE.LineBasicMaterial({ color: "#0284C7", transparent: true, opacity: 0, depthWrite: false }),
  );
  const waterMat = useDisposable(createWaterMaterial);
  const tankWaterMat = useDisposable(() => {
    const m = createWaterMaterial();
    m.uniforms.uRect.value = 1;
    m.uniforms.uColor.value = new THREE.Color("#d4f0fc");
    m.uniforms.uAlpha.value = 0.42;
    m.uniforms.uAmp.value = 0.6;
    return m;
  });
  const coatMat = useDisposable(() => createCoatMaterial(TOILET.waterDepthUv));
  const tankVolumeMat = useDisposable(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#8fd6f5",
        transparent: true,
        opacity: 0.2,
        roughness: 0.1,
        depthWrite: false,
      }),
  );
  const bubbleMat = useDisposable(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        emissive: "#e0f2fe",
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0,
        roughness: 0.1,
        depthWrite: false,
      }),
  );
  const hazeMat = useDisposable(
    () => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false }),
  );
  const pulseMat = useDisposable(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#0284C7",
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
  );

  // ---------- Refs ----------
  const lidRef = useRef<THREE.Group>(null);
  const buttonRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const interiorRef = useRef<THREE.Group>(null);
  const tabletRef = useRef<THREE.Group>(null);
  const tankVolumeRef = useRef<THREE.Mesh>(null);
  const tankTopRef = useRef<THREE.Mesh>(null);
  const bubblesRef = useRef<THREE.InstancedMesh>(null);
  const hazeRef = useRef<THREE.Mesh>(null);
  const labelOpacity = useRef({ tank: 0, press: 0 });
  const labelAnchors = useMemo<LabelAnchor[]>(
    () => [
      { object: interiorRef, position: [0, INNER_FLOOR + 2.85, -0.05], opacity: () => labelOpacity.current.tank },
      {
        object: interiorRef,
        position: [TABLET_REST.x + 0.1, INNER_FLOOR - 0.42, TABLET_REST.z + 0.6],
        opacity: () => labelOpacity.current.tank,
      },
      { object: lidRef, position: [0, TOILET.lid.h / 2 + 0.8, 0], opacity: () => labelOpacity.current.press },
    ],
    [],
  );

  // level được đọc trong vòng lặp khung hình qua ref để chuyển màu mượt.
  const levelRef = useRef(level);
  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  // Vừa thay chỗ ảnh chờ: nắp đã mở, vách két đã trong sẵn như trong ảnh.
  const [open] = useState(() => (step === 1 && clock.current.t >= TIMELINE.step1.posterAt ? 1 : 0));
  const anim = useRef({ lid: open, glass: open, coat: 0, amp: 0.3, ring: 0, alpha: 0.5, depthTint: 0 });
  const waterColor = useMemo(() => CLEAR_WATER.clone(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const bubbleSeeds = useMemo(
    () =>
      Array.from({ length: BUBBLE_COUNT }, (_, i) => {
        const h = Math.sin(i * 91.7) * 43758.5453;
        const f = h - Math.floor(h);
        const g = Math.sin(i * 17.3) * 12345.678;
        const f2 = g - Math.floor(g);
        return {
          ox: (f - 0.5) * 0.6,
          oz: (f2 - 0.5) * 0.4,
          speed: 0.35 + f2 * 0.45,
          phase: f,
          size: 0.5 + f * 0.8,
        };
      }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const t = clock.current?.t ?? 0;
    const a = anim.current;
    const damp = THREE.MathUtils.damp;

    // ---- Nắp két & chế độ trong suốt ----
    const lidTarget = step === 1 && t > TIMELINE.step1.lidOpenAt ? 1 : 0;
    a.lid = damp(a.lid, lidTarget, 3.2, dt);
    const glassTarget = (step === 1 && t > TIMELINE.step1.glassAt) || step === 2 ? 1 : 0;
    a.glass = damp(a.glass, glassTarget, 3.0, dt);

    if (lidRef.current) {
      const e = easeInOut(Math.min(1, a.lid));
      lidRef.current.position.set(0, TOILET.lid.y + 1.25 * e, C.cz - 0.5 * e);
      lidRef.current.rotation.x = -0.38 * e;
    }
    cisternMat.opacity = 1 - 0.86 * a.glass;
    cisternMat.depthWrite = a.glass < 0.02;
    cisternMat.color.setRGB(1 - 0.1 * a.glass, 1 - 0.04 * a.glass, 1 - 0.01 * a.glass);
    outlineMat.opacity = 0.55 * a.glass;
    if (interiorRef.current) interiorRef.current.visible = a.glass > 0.015 || a.lid > 0.05;

    // ---- Viên nén rơi vào góc két ----
    let tabletVisible = step !== 1;
    let tabletY = TABLET_REST.y;
    let tabletSize = 1;
    let wobble = 0;
    let splashTime = -10;
    if (step === 1) {
      const { showAt, dropAt, airDuration, sinkDuration } = TIMELINE.step1;
      const tf = t - dropAt;
      const waterTop = INNER_FLOOR + WATER_FULL;
      tabletVisible = t >= showAt;
      tabletY = TABLET_START_Y;
      tabletSize = Math.max(0.01, easeOut(segment(t, showAt, showAt + 0.3)));
      if (tf >= 0) {
        if (tf < airDuration) {
          tabletY = THREE.MathUtils.lerp(TABLET_START_Y, waterTop, easeIn(tf / airDuration));
        } else {
          const k = easeOut(Math.min(1, (tf - airDuration) / sinkDuration));
          tabletY = THREE.MathUtils.lerp(waterTop, TABLET_REST.y, k);
          splashTime = tf - airDuration;
        }
        wobble = Math.exp(-tf * 1.6) * Math.sin(tf * 7.5);
      }
    }
    if (tabletRef.current) {
      tabletRef.current.visible = tabletVisible;
      tabletRef.current.position.set(TABLET_REST.x, tabletY, TABLET_REST.z);
      tabletRef.current.rotation.set(0.42 * wobble, 0.3, -0.3 * wobble);
      tabletRef.current.scale.setScalar(tabletSize);
    }

    // ---- Bọt khí ----
    let emission = 0;
    if (step === 1 && t > TIMELINE.step1.dropAt + TIMELINE.step1.airDuration) {
      const tb = t - TIMELINE.step1.dropAt - TIMELINE.step1.airDuration;
      emission = Math.min(1, tb * 3) * Math.max(0.25, Math.exp(-tb * 0.35));
    } else if (step === 2 && t < TIMELINE.step2.waitEnd + 0.5) {
      emission = 0.5;
    } else if (step === 1 || step === 2) {
      emission = 0.2;
    }
    bubbleMat.opacity = damp(bubbleMat.opacity, 0.75 * emission * a.glass, 4, dt);

    // ---- Mực nước két (xả & cấp lại) ----
    let tankLevel = 1;
    if (step === 2) {
      const s2 = TIMELINE.step2;
      tankLevel =
        1 -
        0.75 * easeInOut(segment(t, s2.drainStart, s2.drainEnd)) +
        0.75 * easeInOut(segment(t, s2.refillStart, s2.refillEnd));
    }
    const waterH = WATER_FULL * tankLevel;
    if (tankVolumeRef.current) {
      tankVolumeRef.current.scale.y = Math.max(0.001, waterH);
      tankVolumeRef.current.position.y = INNER_FLOOR + waterH / 2;
    }
    if (tankTopRef.current) tankTopRef.current.position.y = INNER_FLOOR + waterH + 0.002;

    const waterTopNow = INNER_FLOOR + waterH;
    if (bubblesRef.current) {
      for (let i = 0; i < BUBBLE_COUNT; i++) {
        const s = bubbleSeeds[i];
        const travel = waterTopNow - (TABLET_REST.y + 0.1);
        const prog = (time * s.speed + s.phase) % 1;
        const y = TABLET_REST.y + 0.1 + prog * Math.max(0.05, travel);
        const fade = Math.sin(Math.PI * prog);
        dummy.position.set(TABLET_REST.x + s.ox + Math.sin(time * 2 + i) * 0.03, y, TABLET_REST.z + s.oz);
        dummy.scale.setScalar(0.035 * s.size * (0.4 + 0.6 * fade));
        dummy.updateMatrix();
        bubblesRef.current.setMatrixAt(i, dummy.matrix);
      }
      bubblesRef.current.instanceMatrix.needsUpdate = true;
    }

    // ---- Quầng hòa tan ----
    let haze = 0;
    if (step === 2) haze = 0.22 * segment(t, 0, 0.6) * (1 - segment(t, 2.6, 3.4));
    hazeMat.opacity = damp(hazeMat.opacity, haze * a.glass, 4, dt);
    if (hazeRef.current) hazeRef.current.scale.setScalar(1 + 0.08 * Math.sin(time * 2.2));

    // ---- Nút xả ----
    let press = 0;
    let pulse = 0;
    if (step === 2) {
      press = Math.sin(Math.PI * segment(t, TIMELINE.step2.pressStart, TIMELINE.step2.pressEnd));
      pulse = segment(t, 2.1, 2.4) * (1 - segment(t, TIMELINE.step2.pressEnd, TIMELINE.step2.pressEnd + 0.4));
    }
    if (buttonRef.current) buttonRef.current.position.y = TOILET.lid.h / 2 + 0.02 - 0.035 * press;
    if (pulseRef.current) {
      const ph = (time * 1.1) % 1;
      pulseRef.current.scale.setScalar(1 + ph * 0.9);
      pulseMat.opacity = pulse * (1 - ph) * 0.7;
    }
    labelOpacity.current.press = pulse;

    // ---- Lớp enzym phủ lòng bồn ----
    let coatProgress = 0;
    let flow = 0;
    if (step === 2) {
      const s2 = TIMELINE.step2;
      coatProgress = easeInOut(segment(t, s2.coatStart, s2.coatEnd));
      flow = segment(t, s2.coatStart, s2.coatStart + 0.3) * (1 - segment(t, s2.coatEnd - 0.2, s2.coatEnd + 1.0));
    } else if (step >= 3) {
      coatProgress = 1;
    }
    a.coat = damp(a.coat, step >= 2 ? 1 : 0, 3, dt);
    coatMat.uniforms.uProgress.value = coatProgress;
    coatMat.uniforms.uFlow.value = flow;
    coatMat.uniforms.uOpacity.value = a.coat;
    coatMat.uniforms.uTime.value = time;

    // ---- Mặt nước lòng bồn ----
    let ampTarget = 0.3;
    let ringTarget = 0;
    let swirl = 0;
    if (step === 2) {
      const s2 = TIMELINE.step2;
      const k = segment(t, s2.coatStart, s2.coatStart + 0.4) * (1 - segment(t, s2.coatEnd, s2.coatEnd + 2.0));
      ampTarget = 0.3 + 2.4 * k;
      swirl = k;
    } else if (step === 3) {
      const done = t * TIMELINE.step3.speed >= TIMELINE.step3.simulatedSeconds;
      ampTarget = 0.45;
      ringTarget = done ? 0 : 1;
    } else if (step === 4) {
      ampTarget = 0.35;
    }
    a.amp = damp(a.amp, ampTarget, 2.5, dt);
    a.ring = damp(a.ring, ringTarget, 2, dt);

    const colored = step === 4 && levelRef.current > 0;
    const target = colored ? SCALE_COLORS[levelRef.current] : CLEAR_WATER;
    waterColor.lerp(target, 1 - Math.exp(-dt * 5));
    a.alpha = damp(a.alpha, colored ? 0.94 : 0.5, 5, dt);
    a.depthTint = damp(a.depthTint, colored ? 1 : 0, 5, dt);

    const wu = waterMat.uniforms;
    wu.uTime.value = time;
    wu.uAmp.value = a.amp;
    wu.uRing.value = a.ring;
    wu.uSwirl.value = swirl;
    wu.uAlpha.value = a.alpha;
    wu.uDepthTint.value = a.depthTint;
    (wu.uColor.value as THREE.Color).copy(waterColor);

    const tu = tankWaterMat.uniforms;
    tu.uTime.value = time;
    tu.uSplashTime.value = splashTime;
    tu.uAmp.value = step === 2 && tankLevel < 0.98 ? 1.6 : 0.6;
    tu.uAlpha.value = 0.42 * Math.min(1, a.glass * 1.4);

    // ---- Nhãn chú thích trong két ----
    labelOpacity.current.tank = Math.max(0, (a.glass - 0.55) / 0.45) * (step <= 2 ? 1 : 0);
  });

  const splashCenter = useMemo(
    () => new THREE.Vector2(TABLET_REST.x / ((C.w - 0.3) / 2), -TABLET_REST.z / ((C.d - 0.3) / 2)),
    [],
  );
  useEffect(() => {
    (tankWaterMat.uniforms.uSplashCenter.value as THREE.Vector2).copy(splashCenter);
  }, [tankWaterMat, splashCenter]);

  return (
    <>
      <StudioLights intensity={1.05} />

      {/* Sàn */}
      {floorTex && (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0.3]}>
          <circleGeometry args={[8.5, 64]} />
          <meshBasicMaterial map={floorTex} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      <ContactShadows frames={60} position={[0, 0.01, 0]} opacity={0.42} scale={14} blur={2.4} far={6} resolution={512} color="#0b2a4a" />

      {/* Thân bồn cầu 1 khối */}
      <mesh geometry={pedestalGeo} material={porcelain} />
      <mesh geometry={bowlGeo} material={bowlMat} position={[0, TOILET.rimY, TOILET.bowl.cz]} />
      <mesh geometry={coatGeo} material={coatMat} position={[0, TOILET.rimY, TOILET.bowl.cz]} renderOrder={2} />
      <mesh
        geometry={waterDiscGeo}
        material={waterMat}
        position={[0, TOILET.waterY, TOILET.bowl.cz]}
        scale={[TOILET.inner.a * TOILET.waterScale, 1, TOILET.inner.b * TOILET.waterScale]}
        renderOrder={1}
      />
      <mesh geometry={seatGeo}>
        <meshPhysicalMaterial color="#fbfcfd" roughness={0.28} clearcoat={0.6} clearcoatRoughness={0.2} />
      </mesh>
      {[-0.62, 0.62].map((x) => (
        <mesh key={x} position={[x, TOILET.topY + 0.1, -0.68]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.085, 0.085, 0.26, 24]} />
          <meshStandardMaterial color="#d5dde6" metalness={1} roughness={0.2} />
        </mesh>
      ))}

      {/* Két nước */}
      <group position={[0, C.cy, C.cz]}>
        <RoundedBox args={[C.w, C.h, C.d]} radius={0.16} smoothness={5} material={cisternMat} renderOrder={5} />
        <lineSegments geometry={outlineGeo} material={outlineMat} renderOrder={6} />

        <group ref={interiorRef} visible={false}>
          {/* Nước trong két */}
          <mesh ref={tankVolumeRef} material={tankVolumeMat} position={[0, INNER_FLOOR + WATER_FULL / 2, 0]} renderOrder={3}>
            <boxGeometry args={[C.w - 0.3, 1, C.d - 0.3]} />
          </mesh>
          <mesh ref={tankTopRef} geometry={tankWaterTopGeo} material={tankWaterMat} position={[0, INNER_FLOOR + WATER_FULL, 0]} renderOrder={4} />

          {/* Ống xả (giữa) */}
          <mesh position={[0, INNER_FLOOR + 1.2, -0.05]}>
            <cylinderGeometry args={[0.28, 0.32, 2.4, 32]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
          </mesh>
          <mesh position={[0, INNER_FLOOR + 2.45, -0.05]}>
            <cylinderGeometry args={[0.36, 0.36, 0.12, 32]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
          </mesh>
          <mesh position={[0.42, INNER_FLOOR + 1.45, -0.05]}>
            <cylinderGeometry args={[0.07, 0.07, 2.9, 16]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
          </mesh>
          {/* Van cấp nước (trái) */}
          <mesh position={[-1.3, INNER_FLOOR + 1.35, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 2.7, 16]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
          </mesh>
          <mesh position={[-1.3, INNER_FLOOR + 1.9, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.42, 24]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
          </mesh>

          {/* Viên nén GlucoScent */}
          <group ref={tabletRef} visible={false}>
            <mesh geometry={tabletGeo}>
              <meshPhysicalMaterial vertexColors map={speckles ?? undefined} color="#F6F8FA" roughness={0.72} metalness={0.02} sheen={0.3} sheenColor="#ffffff" />
            </mesh>
          </group>
          <mesh ref={hazeRef} position={TABLET_REST} material={hazeMat}>
            <sphereGeometry args={[0.62, 24, 16]} />
          </mesh>
          <instancedMesh ref={bubblesRef} args={[undefined, undefined, BUBBLE_COUNT]} material={bubbleMat}>
            <sphereGeometry args={[1, 10, 8]} />
          </instancedMesh>
        </group>
      </group>

      {/* Nắp két nước (nhấc mở) + nút xả */}
      <group ref={lidRef} position={[0, TOILET.lid.y, C.cz]}>
        <RoundedBox args={[TOILET.lid.w, TOILET.lid.h, TOILET.lid.d]} radius={0.09} smoothness={4} material={porcelain} />
        <mesh position={[0, TOILET.lid.h / 2 + 0.005, 0]} rotation-x={-Math.PI / 2}>
          <torusGeometry args={[0.3, 0.025, 12, 48]} />
          <meshStandardMaterial color="#d5dde6" metalness={1} roughness={0.18} />
        </mesh>
        <mesh position={[-0.012, TOILET.lid.h / 2 + 0.02, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.05, 32, 1, false, Math.PI, Math.PI]} />
          <meshStandardMaterial color="#e5ebf1" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh ref={buttonRef} position={[0.012, TOILET.lid.h / 2 + 0.02, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.05, 32, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#e5ebf1" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh ref={pulseRef} position={[0, TOILET.lid.h / 2 + 0.06, 0]} rotation-x={-Math.PI / 2} material={pulseMat}>
          <ringGeometry args={[0.33, 0.37, 48]} />
        </mesh>
      </group>

      <OrbitControls
        ref={controls}
        makeDefault
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.6}
        minPolarAngle={Math.PI * 0.12}
        maxPolarAngle={Math.PI * 0.47}
      />
      <CameraRig step={step} resetViewKey={resetViewKey} controls={controls} />
      <LabelProjector anchors={labelAnchors} elements={labelEls} />
      <TouchScrollFix />
    </>
  );
}

function TouchScrollFix() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      gl.domElement.style.touchAction = "pan-y";
    });
    return () => cancelAnimationFrame(id);
  }, [gl]);
  return null;
}

function ToiletFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-8">
      <svg viewBox="0 0 220 220" className="h-full max-h-72 w-auto" aria-hidden>
        <ellipse cx="110" cy="200" rx="80" ry="10" fill="#0b2a4a" opacity="0.08" />
        <rect x="60" y="20" width="100" height="70" rx="10" fill="#fff" stroke="#dbe3ec" />
        <path d="M40 100h140c0 40-20 70-40 80v16H80v-16c-20-10-40-40-40-80z" fill="#fff" stroke="#dbe3ec" />
        <ellipse cx="110" cy="102" rx="62" ry="14" fill="#e0f2fe" stroke="#bae6fd" />
      </svg>
    </div>
  );
}

type Props = SceneProps & { className?: string; overlay?: ReactNode; onReady?: () => void };

/** Sân khấu 3D: bồn cầu 1 khối + két nước trong suốt + hoạt ảnh 4 bước. */
export default function Toilet3DGuide({ className, overlay, onReady, ...sceneProps }: Props) {
  const labelEls = useRef<Array<HTMLElement | null>>([]);
  return (
    <div className={className}>
      <CanvasShell
        label="Mô phỏng 3D bồn cầu và két nước minh họa 4 bước sử dụng GlucoScent"
        camera={{ position: [6, 10, 10], fov: 32, near: 0.1, far: 120 }}
        fallback={<ToiletFallback />}
        onReady={onReady}
      >
        <ToiletScene {...sceneProps} labelEls={labelEls} />
      </CanvasShell>
      <SceneLabelLayer elements={labelEls}>
        {LABEL_TEXT.map((text) => (
          <span
            key={text}
            className={cn(
              "block select-none whitespace-nowrap rounded-full border border-sky-200/90 bg-white/92 px-3 py-1 text-xs font-semibold text-brand shadow-sm backdrop-blur",
              // Điện thoại: thẻ chú thích nằm đúng chỗ này và đã nói cùng ý
              text === LABEL_TEXT[1] && "max-sm:hidden",
            )}
          >
            {text}
          </span>
        ))}
      </SceneLabelLayer>
      {overlay}
    </div>
  );
}
