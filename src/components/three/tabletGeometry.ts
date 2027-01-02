import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { TABLET_SPEC } from "@/lib/tablet";

export { TABLET_SPEC };

/** Quy đổi: 1 unit = 10 mm. */
export const TABLET_DIMENSIONS = {
  outerRadius: TABLET_SPEC.outerDiameterMm / 20,
  innerRadius: TABLET_SPEC.innerDiameterMm / 20,
  height: TABLET_SPEC.heightMm / 10,
  bevel: TABLET_SPEC.bevelMm / 10,
} as const;

/**
 * Viên nén hình trụ rỗng lõi dựng bằng ExtrudeGeometry: hình tròn ngoài khoét lỗ tròn đồng tâm,
 * vát cạnh bo tròn. Kích thước tổng thể (kể cả phần vát) khớp chính xác TABLET_SPEC.
 */
export function createTabletGeometry(scale = 1) {
  const { outerRadius, innerRadius, height, bevel } = TABLET_DIMENSIONS;

  // Phần vát nở ra ngoài (và thu vào trong lỗ) đúng bằng bevelSize,
  // nên bù trừ để kích thước cuối cùng đúng thông số.
  const shapeOuter = outerRadius - bevel;
  const shapeInner = innerRadius + bevel;

  const shape = new THREE.Shape();
  shape.absarc(0, 0, shapeOuter, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, shapeInner, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const extruded = new THREE.ExtrudeGeometry(shape, {
    depth: height - bevel * 2,
    // Vài vòng đỉnh dọc thân để lòng lõi tối dần vào giữa (paintTablet).
    steps: 4,
    curveSegments: 112,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: 0,
    bevelSegments: 10,
  });

  extruded.rotateX(-Math.PI / 2);
  extruded.center();
  if (scale !== 1) extruded.scale(scale, scale, scale);

  // Pháp tuyến mượt trên mặt cong, giữ nét ở chỗ gấp > 40°.
  const smooth = toCreasedNormals(extruded, THREE.MathUtils.degToRad(40));
  extruded.dispose();
  paintTablet(smooth, scale);
  return smooth;
}

/**
 * - Trải hoa văn: mặt trên, mặt dưới chiếu thẳng; thân và lòng lõi cuốn theo đường tròn, nên hạt không bị kéo méo.
 * - Lòng lõi tối dần vào giữa, thân ngả xanh về phía đáy (màu đỉnh) để nhìn là thấy khối tròn và rỗng.
 */
function paintTablet(geometry: THREE.BufferGeometry, scale: number) {
  const { innerRadius, height, bevel } = TABLET_DIMENSIONS;
  const position = geometry.getAttribute("position");
  const uv = new Float32Array(position.count * 2);
  const color = new Float32Array(position.count * 3);
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const normal = new THREE.Vector3();

  for (let i = 0; i < position.count; i += 3) {
    const corners = [a, b, c].map((v, k) => v.fromBufferAttribute(position, i + k).divideScalar(scale));
    normal.crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize();
    const flat = Math.abs(normal.y) > 0.7;
    const middle = Math.atan2((a.z + b.z + c.z) / 3, (a.x + b.x + c.x) / 3);
    corners.forEach((v, k) => {
      const reach = Math.hypot(v.x, v.z);
      // Góc tính từ tâm tam giác để mảnh nằm vắt qua mốc ±180° không bị xé.
      const turn = Math.atan2(v.z, v.x) - middle;
      const angle = middle + Math.atan2(Math.sin(turn), Math.cos(turn));
      uv.set(flat ? [v.x, v.z] : [angle * reach, v.y], (i + k) * 2);

      const inside = reach < innerRadius + bevel * 0.4;
      const depth = inside ? THREE.MathUtils.smoothstep(height / 2 - Math.abs(v.y), 0, height * 0.42) : 0;
      // Thân viên ngả dần sang xanh về phía đáy, như có bóng nước hắt lên
      const low = inside ? 0 : THREE.MathUtils.smoothstep(-v.y, -height * 0.45, height * 0.6);
      color.set([1 - 0.56 * depth - 0.3 * low, 1 - 0.52 * depth - 0.17 * low, 1 - 0.47 * depth - 0.05 * low], (i + k) * 3);
    });
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geometry.setAttribute("color", new THREE.BufferAttribute(color, 3));
}

/** Bộ số ngẫu nhiên cố định: lần nào mở trang viên nén cũng giống hệt nhau. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Hạt xanh li ti trên nền trắng như viên thật. Một tấm phủ trọn mặt viên nên không lộ họa tiết lặp lại. */
export function createSpeckleTexture(size = 1024) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);

  const rand = seeded(20251);
  // Bột nén: nền trắng lốm đốm xám rất nhạt
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(120, 138, 160, 0.055)" : "rgba(150, 165, 185, 0.075)";
    const spot = size * (0.0012 + 0.0046 * rand() ** 2);
    ctx.fillRect(rand() * size, rand() * size, spot, spot);
  }
  const blues = ["#9bdcf6", "#7cc8f0", "#5aa9e6", "#3f8ad6"];
  for (let i = 0; i < 300; i++) {
    const x = rand() * size;
    const y = rand() * size;
    // Phần lớn là hạt nhỏ, thỉnh thoảng mới có hạt to.
    const radius = size * (0.0024 + 0.0085 * rand() ** 3);
    const corners = 5 + Math.floor(rand() * 3);
    const shape = Array.from({ length: corners }, (_, k) => {
      const angle = ((k + rand() * 0.6) / corners) * Math.PI * 2;
      const reach = radius * (0.6 + 0.6 * rand());
      return [Math.cos(angle) * reach, Math.sin(angle) * reach];
    });
    ctx.fillStyle = blues[Math.floor(rand() * blues.length)];
    ctx.globalAlpha = 0.65 + 0.35 * rand();
    // Hạt nằm ngay mép thì vẽ tiếp ở mép đối diện để hai tấm ghép khít nhau.
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        ctx.beginPath();
        for (const [px, py] of shape) ctx.lineTo(x + ox + px, y + oy + py);
        ctx.fill();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  const perUnit = 1 / (TABLET_DIMENSIONS.outerRadius * 2.1);
  texture.repeat.set(perUnit, perUnit);
  texture.offset.set(0.5, 0.5);
  texture.anisotropy = 8;
  return texture;
}

/** Texture nhiễu hạt mịn (micro-grain) cho bề mặt viên nén lì. */
export function createGrainTexture(size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const image = ctx.createImageData(size, size);
  const rand = seeded(1337);
  for (let i = 0; i < size * size; i++) {
    const v = 118 + rand() * 40;
    image.data[i * 4] = v;
    image.data[i * 4 + 1] = v;
    image.data[i * 4 + 2] = v;
    image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  // làm mềm hạt
  ctx.globalAlpha = 0.5;
  ctx.filter = "blur(0.8px)";
  ctx.drawImage(canvas, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(0.62, 0.62);
  texture.anisotropy = 4;
  return texture;
}
