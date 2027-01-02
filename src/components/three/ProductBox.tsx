"use client";

import { Line, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ComponentRef, type RefObject } from "react";
import * as THREE from "three";

type Vec3 = [number, number, number];

/** Cỡ hộp 65 × 65 × 30 mm. Quy đổi: 1 unit = 10 mm, cùng tỉ lệ với viên nén. */
const SIZE: Vec3 = [6.5, 6.5, 3];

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

const GLOSS = {
  roughness: 0.5,
  metalness: 0.05,
  clearcoat: 0.12,
  clearcoatRoughness: 0.3,
  envMapIntensity: 0.05,
  specularIntensity: 0.3,
  transparent: true,
  polygonOffset: true,
  polygonOffsetFactor: 1,
  polygonOffsetUnits: 1,
} as const;

/** Hộp GlucoScent: mặt trước dựng từ logo gốc, mặt bên in phần Lưu ý. `opacity` để hộp mờ đi khi xem thông số viên. */
export function ProductBox({ opacity }: { opacity: RefObject<number> }) {
  const [front, side] = useTexture(["/media/hop-truoc-v1.webp", "/media/hop-ben-v1.webp"]);
  const meshRef = useRef<THREE.Mesh>(null);
  const edgesRef = useRef<ComponentRef<typeof Line>>(null);
  const shown = useRef(-1);

  useMemo(() => {
    for (const map of [front, side]) {
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
    }
  }, [front, side]);

  useFrame(() => {
    if (shown.current === opacity.current) return;
    shown.current = opacity.current;
    for (const material of (meshRef.current?.material ?? []) as THREE.Material[]) material.opacity = shown.current;
    if (edgesRef.current) edgesRef.current.material.opacity = 0.55 * shown.current;
  });

  return (
    <>
      <mesh ref={meshRef}>
        <boxGeometry args={SIZE} />
        {/* Thứ tự mặt: phải, trái, trên, dưới, trước, sau */}
        <meshPhysicalMaterial attach="material-0" {...GLOSS} color="#122c6c" />
        <meshPhysicalMaterial attach="material-1" {...GLOSS} map={side} color="#9fb0d6" toneMapped={false} />
        <meshPhysicalMaterial attach="material-2" {...GLOSS} color="#22397c" clearcoat={0} />
        <meshPhysicalMaterial attach="material-3" {...GLOSS} color="#0a1d50" />
        <meshPhysicalMaterial attach="material-4" {...GLOSS} map={front} color="#4a536a" emissiveMap={front} emissive="#ffffff" emissiveIntensity={0.8} toneMapped={false} />
        <meshPhysicalMaterial attach="material-5" {...GLOSS} map={front} color="#4a536a" emissiveMap={front} emissive="#ffffff" emissiveIntensity={0.8} toneMapped={false} />
      </mesh>
      <Line ref={edgesRef} segments points={EDGES} color="#82abf0" lineWidth={1.3} transparent opacity={0.55} toneMapped={false} />
    </>
  );
}
