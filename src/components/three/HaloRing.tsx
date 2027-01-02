"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, type RefObject } from "react";
import * as THREE from "three";

const VERTEX = /* glsl */ `
  varying vec2 vAt;
  void main() {
    vAt = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Hai vòng sáng như trên hình sản phẩm: vòng trong lõi trắng quầng xanh, vòng ngoài tím hồng chỉ rõ ở bên trái.
 * Bề dày tính bằng pixel màn hình (fwidth) nên nhìn nghiêng mấy nét vẫn đều. Một đốm sáng chạy chậm quanh vòng.
 */
const FRAGMENT = /* glsl */ `
  varying vec2 vAt;
  uniform float uTurn;
  uniform float uFade;
  uniform float uDpr;
  uniform float uWidth;

  vec4 over(vec4 top, vec4 under) {
    float a = top.a + under.a * (1.0 - top.a);
    return vec4((top.rgb * top.a + under.rgb * under.a * (1.0 - top.a)) / max(a, 0.0001), a);
  }

  vec4 ring(float radius, float width, vec3 core, vec3 halo, float glow) {
    float d = length(vAt) - radius;
    float px = abs(d) / (fwidth(d) * uDpr);
    float line = 1.0 - smoothstep(width - 0.5, width + 0.7, px);
    float soft = exp(-px / 2.2) * 0.8 + exp(-px / 9.0) * 0.26;
    return over(vec4(core, line), vec4(halo, soft * glow));
  }

  void main() {
    float angle = atan(vAt.y, vAt.x);
    float left = 0.5 - 0.5 * cos(angle);
    float run = pow(0.5 + 0.5 * cos(angle - uTurn), 14.0);

    vec4 blue = ring(1.0, 0.85, vec3(0.94, 0.995, 1.0), vec3(0.13, 0.62, 1.0), 0.8 + 0.7 * run);
    blue.a *= 0.72 + 0.28 * run;
    vec4 iris = ring(1.055, 0.55, vec3(0.80, 0.66, 1.0), mix(vec3(0.62, 0.42, 1.0), vec3(1.0, 0.42, 0.86), smoothstep(0.35, 1.0, left)), 0.8);
    iris.a *= smoothstep(0.3, 0.95, left) * 0.9;

    // Mép tấm phẳng tan hết để không lộ đường cắt của quầng sáng
    float reach = length(vAt);
    float edge = smoothstep(0.62, 0.8, reach) * (1.0 - smoothstep(1.2, 1.38, reach));
    // Quầng sáng chạm mép khung vẽ thì nhạt dần, không bị cắt ngang
    float x = gl_FragCoord.x / uWidth;
    edge *= smoothstep(0.0, 0.024, x) * smoothstep(0.0, 0.024, 1.0 - x);
    vec4 c = over(blue, iris);
    gl_FragColor = vec4(c.rgb, c.a * edge * uFade);
  }
`;

const SHADE = /* glsl */ `
  varying vec2 vAt;
  uniform float uFade;
  void main() {
    float r = length(vAt * vec2(1.0, 1.15));
    gl_FragColor = vec4(0.05, 0.30, 0.66, 0.3 * pow(max(0.0, 1.0 - r), 1.5) * uFade);
  }
`;

/** Góc của đốm sáng khi vừa mở: phía trước, bên trái. */
const START = -2.3;

/** Tạo vật liệu một lần rồi đổi số liệu trực tiếp: nếu truyền qua thẻ <shaderMaterial> thì thư viện giữ một bản sao riêng. */
function createMaterials() {
  const uniforms = { uTurn: { value: START }, uFade: { value: 1 }, uDpr: { value: 1 }, uWidth: { value: 1 } };
  const make = (fragmentShader: string) =>
    new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  return { uniforms, ring: make(FRAGMENT), shade: make(SHADE) };
}

/** Vòng sáng nằm ngang quanh hộp và viên nén, kèm bóng dịu dưới đáy. `opacity` để vòng mờ đi khi xem thông số viên. */
export function HaloRing({ opacity, still }: { opacity: RefObject<number>; still: boolean }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const { uniforms, ring, shade } = useMemo(createMaterials, []);
  useEffect(
    () => () => {
      ring.dispose();
      shade.dispose();
    },
    [ring, shade],
  );

  useFrame(({ gl }, delta) => {
    if (!still) uniforms.uTurn.value += Math.min(delta, 0.05) * 0.55;
    uniforms.uFade.value = opacity.current;
    uniforms.uDpr.value = dpr;
    uniforms.uWidth.value = gl.domElement.width;
  });

  return (
    <>
      {/* Vẽ trước hộp: hộp đứng trong vòng nên luôn che vòng, xoay kiểu gì vòng cũng không cắt ngang chữ trên hộp */}
      <mesh renderOrder={-2} rotation-x={-Math.PI / 2} material={shade}>
        <circleGeometry args={[1, 48]} />
      </mesh>
      <mesh renderOrder={-1} rotation-x={-Math.PI / 2} material={ring}>
        <ringGeometry args={[0.6, 1.4, 128, 1]} />
      </mesh>
    </>
  );
}
