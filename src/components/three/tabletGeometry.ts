import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Quy đổi: 1 unit = 10 mm. */
export const TABLET_SPEC = {
  outerDiameterMm: 72,
  innerDiameterMm: 24,
  heightMm: 38,
  bevelMm: 2.5,
  weightG: 200,
} as const;

export const TABLET_DIMENSIONS = {
  outerRadius: TABLET_SPEC.outerDiameterMm / 20, // 3.6
  innerRadius: TABLET_SPEC.innerDiameterMm / 20, // 1.2
  height: TABLET_SPEC.heightMm / 10, // 3.8
  bevel: TABLET_SPEC.bevelMm / 10, // 0.25
} as const;

/**
 * Viên nén hình trụ rỗng lõi dựng bằng ExtrudeGeometry: hình tròn ngoài khoét lỗ tròn đồng tâm,
 * vát cạnh bo tròn. Kích thước tổng thể (kể cả phần vát) khớp chính xác thông số:
 * Ø ngoài 72 mm, Ø lõi 24 mm, cao 38 mm, bo 2.5 mm.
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
    steps: 1,
    curveSegments: 112,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: 0,
    bevelSegments: 8,
  });

  extruded.rotateX(-Math.PI / 2);
  extruded.center();
  if (scale !== 1) extruded.scale(scale, scale, scale);

  // Pháp tuyến mượt trên mặt cong, giữ nét ở chỗ gấp > 40°.
  const smooth = toCreasedNormals(extruded, THREE.MathUtils.degToRad(40));
  extruded.dispose();
  return smooth;
}

/** Chữ "G" dập nổi rất mảnh trên mặt viên nén (giúp nhận biết chuyển động xoay). */
export function createEmbossGeometry() {
  // Cung tròn từ góc trên-phải, chạy ngược chiều kim đồng hồ về giữa-phải → nét gạch ngang vào tâm.
  const arc = new THREE.TorusGeometry(0.34, 0.05, 12, 72, Math.PI * 1.72);
  arc.rotateZ(Math.PI * 0.28);
  const bar = new THREE.BoxGeometry(0.26, 0.1, 0.1, 1, 1, 1);
  bar.translate(0.21, 0, 0);
  const merged = mergeGeometries([arc, bar]) ?? arc;
  // Nằm phẳng trên mặt viên nén, dập nổi rất thấp.
  merged.rotateX(-Math.PI / 2);
  merged.scale(1, 0.45, 1);
  return merged;
}

/** Texture nhiễu hạt mịn (micro-grain) cho bề mặt viên nén lì. */
export function createGrainTexture(size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const image = ctx.createImageData(size, size);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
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
  texture.repeat.set(0.35, 0.35);
  texture.anisotropy = 4;
  return texture;
}
