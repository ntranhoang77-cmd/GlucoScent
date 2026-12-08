import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Bồn cầu 1 khối tối giản — đơn vị cảnh: 1 unit = 10 cm, sàn ở y = 0, mặt trước hướng +z.
 */
export const TOILET = (() => {
  const bevel = 0.22;
  const extrudeDepth = 3.45;
  const topY = extrudeDepth + bevel * 2; // 3.89
  const bowl = { cz: 1.15, a: 1.32, b: 1.62 }; // miệng bồn tại mặt trên
  const rimY = topY - bevel; // nơi phần vát kết thúc, lòng bồn bắt đầu
  const inner = { a: bowl.a - bevel, b: bowl.b - bevel };
  const bowlDepth = 2.1;
  const waterDrop = 1.25;
  const waterScale = Math.sqrt(1 - (waterDrop / bowlDepth) ** 2);
  const cistern = { w: 3.7, h: 3.3, d: 1.55, cz: -1.72 };
  const cisternCy = topY - 0.12 + cistern.h / 2;
  return {
    bevel,
    extrudeDepth,
    topY,
    bowl,
    rimY,
    inner,
    bowlDepth,
    waterY: rimY - waterDrop,
    waterScale: waterScale * 1.012,
    /** độ sâu (theo uv.y của bán cầu) của mực nước */
    waterDepthUv: (Math.asin(waterDrop / bowlDepth) * 2) / Math.PI,
    cistern: { ...cistern, cy: cisternCy },
    lid: { w: 3.86, h: 0.22, d: 1.72, y: cisternCy + cistern.h / 2 + 0.115 },
  };
})();

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function ellipsePoints(cx: number, cz: number, a: number, b: number, from: number, to: number, n: number) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = from + ((to - from) * i) / n;
    pts.push(new THREE.Vector2(cx + a * Math.cos(t), cz + b * Math.sin(t)));
  }
  return pts;
}

/** Thân bồn cầu (skirted) — ExtrudeGeometry từ đường viền nhìn từ trên, có khoét miệng bồn. */
export function createPedestalGeometry() {
  const zBack = -2.55;
  const wb = 1.72;
  const rc = 0.45;
  const ws = 1.84;
  const zJoin = 0.9;

  const outline: THREE.Vector2[] = [];
  outline.push(new THREE.Vector2(-wb + rc, zBack));
  outline.push(...ellipsePoints(wb - rc, zBack + rc, rc, rc, -Math.PI / 2, 0, 10));
  outline.push(...ellipsePoints(0, zJoin, ws, 2.45, 0, Math.PI, 72));
  outline.push(...ellipsePoints(-wb + rc, zBack + rc, rc, rc, Math.PI, Math.PI * 1.5, 10));

  // Shape nằm trong mặt phẳng XY với y = -z (sau khi xoay -90° quanh X sẽ về đúng XZ).
  const shape = new THREE.Shape(outline.map((p) => new THREE.Vector2(p.x, -p.y)));
  const hole = new THREE.Path(
    ellipsePoints(0, TOILET.bowl.cz, TOILET.bowl.a, TOILET.bowl.b, 0, Math.PI * 2, 96).map(
      (p) => new THREE.Vector2(p.x, -p.y),
    ),
  );
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: TOILET.extrudeDepth,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: TOILET.bevel,
    bevelSize: TOILET.bevel,
    bevelSegments: 6,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, TOILET.bevel, 0);

  // Thon nhẹ phần chân để dáng thanh thoát.
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const zc = 0.4;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const s = 0.86 + 0.14 * smoothstep(0.2, 2.9, y);
    pos.setX(i, pos.getX(i) * s);
    pos.setZ(i, zc + (pos.getZ(i) - zc) * s);
  }
  pos.needsUpdate = true;

  const smooth = toCreasedNormals(geo, THREE.MathUtils.degToRad(38));
  geo.dispose();
  return smooth;
}

/** Lòng bồn: nửa dưới elipxoit, khớp tiếp tuyến với thành miệng bồn. */
export function createBowlGeometry(scale = 1) {
  const g = new THREE.SphereGeometry(1, 96, 40, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  g.scale(TOILET.inner.a * scale, TOILET.bowlDepth * scale, TOILET.inner.b * scale);
  return g;
}

/** Nắp ngồi (vòng bệ) mảnh, bo tròn. */
export function createSeatGeometry() {
  const { cz, a, b } = TOILET.bowl;
  const shape = new THREE.Shape(
    ellipsePoints(0, cz, a + 0.34, b + 0.36, 0, Math.PI * 2, 96).map((p) => new THREE.Vector2(p.x, -p.y)),
  );
  shape.holes.push(
    new THREE.Path(
      ellipsePoints(0, cz, a - 0.08, b - 0.06, 0, Math.PI * 2, 96).map((p) => new THREE.Vector2(p.x, -p.y)),
    ),
  );
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 4,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, TOILET.topY + 0.04 + 0.07, 0);
  const smooth = toCreasedNormals(geo, THREE.MathUtils.degToRad(40));
  geo.dispose();
  return smooth;
}

/** Nền sàn tròn chuyển mờ dần (radial gradient). */
export function createFloorTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(226,234,242,1)");
  g.addColorStop(0.55, "rgba(233,239,246,0.85)");
  g.addColorStop(1, "rgba(248,250,252,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
