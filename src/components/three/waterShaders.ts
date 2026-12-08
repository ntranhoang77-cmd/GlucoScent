import * as THREE from "three";

/**
 * Mặt nước lòng bồn cầu: gợn sóng tính bằng pháp tuyến trong fragment shader,
 * màu chuyển mượt (lerp từ JS), giữ đúng tông màu đối chiếu (không tone-map).
 */
export function createWaterMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color("#eef6fa") },
      uAlpha: { value: 0.5 },
      uAmp: { value: 0.3 },
      uRing: { value: 0 },
      uSplashTime: { value: -10 },
      uSplashCenter: { value: new THREE.Vector2(0, 0) },
      uSwirl: { value: 0 },
      uDepthTint: { value: 0 },
      uRect: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vPos;
      varying vec3 vWorldPos;
      void main() {
        vPos = uv * 2.0 - 1.0;
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorldPos = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uAlpha;
      uniform float uAmp;
      uniform float uRing;
      uniform float uSplashTime;
      uniform vec2 uSplashCenter;
      uniform float uSwirl;
      uniform float uDepthTint;
      uniform float uRect;
      varying vec2 vPos;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vPos;
        float r = length(p);
        if (uRect < 0.5 && r > 1.0) discard;
        float edgeR = uRect > 0.5 ? max(abs(p.x), abs(p.y)) : r;

        // xoáy nhẹ khi xả nước
        float ang = uSwirl * (1.0 - r) * 2.4 * sin(uTime * 0.8);
        float cs = cos(ang), sn = sin(ang);
        vec2 q = vec2(cs * p.x - sn * p.y, sn * p.x + cs * p.y);

        vec2 grad = vec2(0.0);
        grad += vec2(0.8, 0.6) * cos(dot(q, vec2(7.0, 5.0)) + uTime * 1.25) * 0.035;
        grad += vec2(-0.5, 0.85) * cos(dot(q, vec2(-4.0, 9.0)) - uTime * 1.6) * 0.03;
        grad += vec2(0.3, -0.95) * cos(dot(q, vec2(11.0, -3.0)) + uTime * 2.1) * 0.02;
        grad *= uAmp;

        // vòng gợn đồng tâm (chờ phản ứng màu)
        if (uRing > 0.001) {
          for (int i = 0; i < 3; i++) {
            float phase = fract(uTime * 0.32 + float(i) / 3.0);
            float radius = phase * 1.1;
            float w = exp(-pow((r - radius) / 0.06, 2.0)) * (1.0 - phase);
            grad += (p / max(r, 0.001)) * w * 0.45 * uRing * cos((r - radius) * 40.0);
          }
        }

        // vòng bắn nước khi viên nén rơi
        float st = uSplashTime;
        if (st > 0.0 && st < 2.5) {
          vec2 d = p - uSplashCenter;
          float rr = length(d);
          float radius = st * 0.55;
          float w = exp(-pow((rr - radius) / 0.05, 2.0)) * (1.0 - st / 2.5);
          grad += (d / max(rr, 0.001)) * w * 0.9 * cos((rr - radius) * 50.0);
        }

        vec3 n = normalize(vec3(-grad.x, 1.0, -grad.y));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(vec3(0.35, 1.0, 0.55));
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(n, H), 0.0), 140.0);
        float spec2 = pow(max(dot(n, normalize(vec3(-0.6, 1.0, 0.2) + V)), 0.0), 60.0);
        float fres = pow(1.0 - max(dot(n, V), 0.0), 4.0);

        vec3 col = uColor * (0.9 + 0.12 * dot(n, L));
        // chiều sâu: lòng nước sẫm nhẹ ở giữa khi đã đổi màu
        col = mix(col, col * 0.84, smoothstep(0.95, 0.0, r) * uDepthTint);
        // viền mềm sát thành sứ
        float edge = smoothstep(0.82, 1.0, edgeR);
        col = mix(col, col * 0.93 + 0.07, edge * 0.5);
        col += vec3(1.0) * (spec * 0.55 + spec2 * 0.12) + fres * 0.06;

        float alpha = uAlpha + spec * 0.4;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Lớp enzym phủ lòng bồn cầu: vệt nước sáng chảy từ vành xuống, để lại lớp phủ sáng nhẹ.
 * Áp lên nửa dưới hình cầu (uv.y = 1 ở vành, 0 ở đáy).
 */
export function createCoatMaterial(waterDepth: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uOpacity: { value: 0 },
      uFlow: { value: 0 },
      uWaterDepth: { value: waterDepth },
      uTint: { value: new THREE.Color("#7dd3fc") },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorldPos = world.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uProgress;
      uniform float uOpacity;
      uniform float uFlow;
      uniform float uWaterDepth;
      uniform vec3 uTint;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;

      void main() {
        float depth = 1.0 - vUv.y;
        float above = 1.0 - smoothstep(uWaterDepth - 0.015, uWaterDepth + 0.005, depth);
        if (above <= 0.0) discard;

        float front = uProgress * (uWaterDepth + 0.06);
        float wobble = 0.018 * sin(vUv.x * 6.2831 * 9.0 + uTime * 2.0);
        float covered = 1.0 - smoothstep(front - 0.05, front + 0.005, depth + wobble);
        float band = exp(-pow((depth + wobble - front) / 0.028, 2.0)) * step(0.001, uProgress) * (1.0 - step(0.999, uProgress));

        float streak = 0.5 + 0.5 * sin(vUv.x * 6.2831 * 28.0 + depth * 22.0 - uTime * 7.0);
        streak = pow(streak, 6.0);

        vec3 V = normalize(cameraPosition - vWorldPos);
        float fres = pow(1.0 - abs(dot(normalize(vNormalW), V)), 2.0);
        float shimmer = 0.5 + 0.5 * sin(uTime * 1.4 + vUv.x * 18.0 + depth * 9.0);

        float a = covered * (0.12 + 0.12 * fres + 0.05 * shimmer + 0.22 * streak * uFlow);
        a += band * 0.6 * uFlow;
        a *= above * uOpacity;

        vec3 col = mix(vec3(1.0), uTint, 0.55 + 0.25 * fres);
        col = mix(col, vec3(1.0), band * 0.7);
        gl_FragColor = vec4(col, clamp(a, 0.0, 0.9));
        #include <colorspace_fragment>
      }
    `,
  });
}
