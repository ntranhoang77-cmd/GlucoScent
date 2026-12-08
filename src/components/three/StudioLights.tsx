"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Ánh sáng studio 3 điểm dịu mắt + môi trường phản chiếu dựng hoàn toàn bằng Lightformer
 * (không tải file HDR bên ngoài).
 */
export function StudioLights({ intensity = 1 }: { intensity?: number }) {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#d9e3ee", 0.65 * intensity]} />
      {/* Key */}
      <directionalLight position={[6, 9, 7]} intensity={1.55 * intensity} />
      {/* Fill */}
      <directionalLight position={[-7, 3.5, 4]} intensity={0.5 * intensity} color="#eef6ff" />
      {/* Rim */}
      <directionalLight position={[0, 6, -9]} intensity={0.95 * intensity} color="#ffffff" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#e4e8ec"]} />
        <Lightformer form="rect" intensity={2.4} position={[0, 7, 1]} rotation-x={Math.PI / 2} scale={[12, 5, 1]} />
        <Lightformer form="rect" intensity={1.3} position={[-7, 2, 3]} rotation-y={Math.PI / 2.4} scale={[7, 3, 1]} />
        <Lightformer form="rect" intensity={1.3} position={[7, 2, 3]} rotation-y={-Math.PI / 2.4} scale={[7, 3, 1]} />
        <Lightformer form="rect" intensity={0.9} position={[0, 2, 9]} scale={[10, 2, 1]} />
        <Lightformer form="ring" intensity={0.8} position={[0, 3, -8]} scale={5} />
      </Environment>
    </>
  );
}
