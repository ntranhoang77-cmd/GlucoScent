"use client";

import { Line, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState, type ComponentRef, type RefObject } from "react";
import * as THREE from "three";

type Vec3 = [number, number, number];

/** Cỡ hộp thật: rộng 65 × cao 65 × sâu 40 mm. Quy đổi: 1 unit = 10 mm, cùng tỉ lệ với viên nén. */
const SIZE: Vec3 = [6.5, 6.5, 4];
/** Khối lùi ra sau để mặt trước luôn cách tâm xoay 15 mm: cảnh được căn theo mặt trước, không theo độ sâu của hộp. */
const SET_BACK = 1.5 - SIZE[2] / 2;

/** Ảnh in của từng mặt, cắt từ file thiết kế hộp. Đổi thiết kế thì xuất ảnh mới với số bản mới (v2 → v3). */
type Side = "truoc" | "sau" | "trai" | "phai" | "tren";
const printed = (side: Side) => `/media/hop-${side}-v2.webp`;

/** Mười hai cạnh hộp, mỗi cạnh một đoạn thẳng. */
const EDGES: Vec3[] = (() => {
  const [x, y, z] = SIZE.map((v) => v / 2);
  const out: Vec3[] = [];
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      out.push([-x, a * y, b * z], [x, a * y, b * z]);
      out.push([a * x, -y, b * z], [a * x, y, b * z]);
      out.push([a * x, b * y, -z], [a * x, b * y, z]);
    }
  }
  return out;
})();

/** Cạnh hộp vẽ đè lên mặt, nên mặt lùi một chút để nét không bị lẹm. */
const PAPER = { transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, toneMapped: false } as const;

/** Giữ chữ nhỏ nét khi mặt hộp nằm nghiêng. */
const keepSharp = (texture: THREE.Texture) => {
  texture.anisotropy = 8;
};

/**
 * Một mặt có in. Giấy mờ nên không tính bóng đèn: màu giữ đúng file in và chữ đọc được ở mọi góc xoay;
 * `shade` cho mỗi mặt sáng tối khác nhau một chút để thấy khối.
 */
function Printed({ at, side, shade }: { at: number; side: Side; shade: number }) {
  const map = useTexture(printed(side), keepSharp);
  return <meshBasicMaterial attach={`material-${at}`} {...PAPER} map={map} color={[shade, shade, shade]} />;
}

function Plain({ at, color }: { at: number; color: string }) {
  return <meshBasicMaterial attach={`material-${at}`} {...PAPER} color={color} />;
}

/**
 * Hai mặt khuất lúc đầu chỉ tải khi sắp xoay: rê chuột vào khung, hoặc trên máy cảm ứng thì ngay khi khối 3D mở
 * (lúc đó người xem vừa chạm vào).
 */
function useAboutToTurn() {
  const canvas = useThree((s) => s.gl.domElement);
  const [turning, setTurning] = useState(false);
  useEffect(() => {
    const start = () => setTurning(true);
    const touch = window.matchMedia("(hover: none)").matches ? window.setTimeout(start, 300) : 0;
    canvas.addEventListener("pointermove", start, { once: true });
    canvas.addEventListener("pointerdown", start, { once: true });
    return () => {
      window.clearTimeout(touch);
      canvas.removeEventListener("pointermove", start);
      canvas.removeEventListener("pointerdown", start);
    };
  }, [canvas]);
  return turning;
}

/** Hộp GlucoScent đúng theo file in. `opacity` để hộp mờ đi khi xem thông số viên. */
export function ProductBox({ opacity }: { opacity: RefObject<number> }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const edgesRef = useRef<ComponentRef<typeof Line>>(null);
  const turning = useAboutToTurn();

  useFrame(() => {
    for (const material of (meshRef.current?.material ?? []) as THREE.Material[]) material.opacity = opacity.current;
    if (edgesRef.current) edgesRef.current.material.opacity = 0.55 * opacity.current;
  });

  const right = <Plain at={0} color="#062a5e" />;
  const back = <Plain at={5} color="#062a5e" />;
  return (
    <group position-z={SET_BACK}>
      <mesh ref={meshRef}>
        <boxGeometry args={SIZE} />
        {/* Thứ tự mặt: phải, trái, trên, dưới, trước, sau */}
        <Suspense fallback={right}>{turning ? <Printed at={0} side="phai" shade={0.84} /> : right}</Suspense>
        <Printed at={1} side="trai" shade={0.74} />
        <Printed at={2} side="tren" shade={1.35} />
        <Plain at={3} color="#041a40" />
        <Printed at={4} side="truoc" shade={1} />
        <Suspense fallback={back}>{turning ? <Printed at={5} side="sau" shade={1} /> : back}</Suspense>
      </mesh>
      <Line ref={edgesRef} segments points={EDGES} color="#82abf0" lineWidth={1.3} transparent opacity={0.55} toneMapped={false} />
    </group>
  );
}
