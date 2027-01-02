import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createBowlGeometry, createPedestalGeometry, createSeatGeometry, TOILET } from "@/components/three/toiletGeometry";

describe("mô hình bồn cầu 3D", () => {
  it("nhìn từ trên xuống không có khe hở nào quanh miệng bồn", () => {
    const { bowl, rimY, bowlDepth } = TOILET;
    // Vật liệu một mặt như trên web: mặt bị lật ngược thì mắt người xem nhìn xuyên qua.
    const oneSided = new THREE.MeshBasicMaterial();
    const body = new THREE.Mesh(createPedestalGeometry(), oneSided);
    const seat = new THREE.Mesh(createSeatGeometry(), oneSided);
    const inside = new THREE.Mesh(createBowlGeometry(1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    inside.position.set(0, rimY, bowl.cz);
    const parts = [body, seat, inside];
    parts.forEach((part) => part.updateMatrixWorld(true));

    const ray = new THREE.Raycaster();
    const down = new THREE.Vector3(0, -1, 0);
    const leaks: string[] = [];
    for (let angle = 0; angle < 360; angle += 15) {
      for (let reach = 0.5; reach <= 1.15; reach += 0.025) {
        const t = THREE.MathUtils.degToRad(angle);
        ray.set(new THREE.Vector3(bowl.a * reach * Math.cos(t), 10, bowl.cz + bowl.b * reach * Math.sin(t)), down);
        const first = ray.intersectObjects(parts)[0];
        if (!first || first.point.y < rimY - bowlDepth - 0.01) leaks.push(`${angle}° × ${reach.toFixed(3)}`);
      }
    }
    expect(leaks).toEqual([]);
  });
});
