import * as THREE from "three";
import type { Kit } from "../kit";
import { smoothstep } from "../math";
import type { Chapter } from "./types";

interface TunnelLetter {
  outer: THREE.Group;
  inner: THREE.Group;
  front: THREE.MeshBasicMaterial;
  z: number;
  x: number;
  size: number;
  hover: number;
  rise: number;
}

interface Ring {
  material: THREE.MeshBasicMaterial;
  z: number;
}

const WORDS: ReadonlyArray<readonly [string, number]> = [
  ["REACT &", -104.5],
  ["NEXT.JS", -111],
  ["AI", -119],
  ["INTEGRATION", -125.5],
];

export function buildTunnel(kit: Kit, group: THREE.Group): Chapter {
  const { materials: m, color: c } = kit;
  const start = -100;
  const end = -134;
  const length = start - end;
  const middle = (start + end) / 2;
  const cold = c(0xfff1e2);
  const hot = c(0xffb070).multiplyScalar(3);
  const ringColor = c(0xffb877);

  const dark = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: THREE.DoubleSide });
  kit.tinted.push([dark, 0.62]);
  [-1, 1].forEach((side) => {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(length, 4.6), dark);
    wall.rotation.y = (-side * Math.PI) / 2;
    wall.position.set(side * 4.5, 2.3, middle);
    wall.receiveShadow = true;
    group.add(wall);
  });
  const ceiling = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, length, 28, 1, true, Math.PI / 2, Math.PI), dark);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 4.6, middle);
  group.add(ceiling);

  for (let z = start; z >= end; z -= 4) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(4.45, 0.28, 6, 24, Math.PI), m.building);
    arch.position.set(0, 4.6, z);
    group.add(arch);
    [-1, 1].forEach((side) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.6, 0.5), m.building);
      pillar.position.set(side * 4.3, 2.3, z);
      group.add(pillar);
    });
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.3), m.light);
    lamp.position.set(0, 9, z - 2);
    group.add(lamp);
  }

  const letters: TunnelLetter[] = [];
  const sideColor = c(0xb8644a);
  WORDS.forEach(([text, z]) => {
    const chars = [...text];
    const measure = (size: number) =>
      chars.reduce((sum, char) => sum + (char === " " ? size * 0.4 : kit.letter(char).width * size + size * 0.1), 0) - size * 0.1;
    const size = Math.min(1.7, 6.6 / measure(1));
    const geometry = new THREE.PlaneGeometry(size, size);
    let cursor = -measure(size) / 2;
    chars.forEach((char) => {
      if (char === " ") {
        cursor += size * 0.4;
        return;
      }
      const glyph = kit.letter(char);
      const width = glyph.width * size;
      const x = cursor + width / 2;
      cursor += width + size * 0.1;
      const outer = new THREE.Group();
      const inner = new THREE.Group();
      outer.add(inner);
      outer.position.set(x, 0, z);
      group.add(outer);
      const front = new THREE.MeshBasicMaterial({
        map: glyph.texture,
        color: new THREE.Color(),
        transparent: true,
        alphaTest: 0.35,
        toneMapped: false,
        side: THREE.DoubleSide,
      });
      const back = new THREE.MeshBasicMaterial({
        map: glyph.texture,
        color: sideColor,
        transparent: true,
        alphaTest: 0.35,
        toneMapped: false,
        side: THREE.DoubleSide,
      });
      for (let k = 0; k < 6; k++) {
        const layer = new THREE.Mesh(geometry, k === 5 ? front : back);
        layer.position.set(0, size * 0.36, (k - 5) * 0.05);
        inner.add(layer);
      }
      letters.push({ outer, inner, front, z, x, size, hover: 0, rise: 0 });
    });
  });

  const rings: Ring[] = [];
  for (let z = start; z >= end; z -= 4) {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(), toneMapped: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.12, 0.05, 6, 48, Math.PI), material);
    ring.position.set(0, 4.6, z + 0.3);
    group.add(ring);
    rings.push({ material, z });
  }

  const strip = new THREE.MeshBasicMaterial({ color: c(0xffb877).multiplyScalar(1.6), toneMapped: false });
  [-3.95, 3.95].forEach((x) => {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, length), strip);
    line.position.set(x, 0.04, middle);
    group.add(line);
  });
  kit.instanced(
    [
      [-11, 0, -100, 14, 16, 4],
      [11, 0, -100, 14, 16, 4],
      [0, 9.2, -100, 8, 7, 4],
    ],
    m.gate,
    group,
  );
  kit.plane(9, length + 6, m.road, 0, 0.02, middle, group);

  const projected = new THREE.Vector3();
  return {
    update({ time, delta, camera, cameraTarget, pointer, hover }) {
      if (!group.visible) return;
      letters.forEach((letter) => {
        const distance = cameraTarget.z - letter.z;
        const riseTarget = smoothstep(30, 14, distance);
        const pass = smoothstep(7, -0.5, distance);
        const side = letter.x < 0 ? -1 : 1;
        letter.outer.position.x = letter.x + side * pass * (3.9 - Math.abs(letter.x)) * 0.8;
        letter.outer.rotation.y = -side * pass * 1.1;
        letter.rise += (riseTarget - letter.rise) * (1 - Math.exp(-delta * 6));
        letter.inner.rotation.x = (-Math.PI / 2) * (1 - letter.rise);
        let hoverTarget = 0;
        let lean = 0;
        if (hover && letter.rise > 0.6) {
          projected.set(0, letter.size * 0.5, 0).applyMatrix4(letter.inner.matrixWorld).project(camera);
          const dx = (projected.x - pointer.x) * camera.aspect;
          const dy = projected.y + pointer.y;
          const reach = Math.hypot(dx, dy);
          if (projected.z < 1 && reach < 0.22) {
            hoverTarget = 1 - reach / 0.22;
            lean = Math.sign(dx);
          }
        }
        letter.hover += (hoverTarget - letter.hover) * (1 - Math.exp(-delta * 9));
        letter.inner.position.z = letter.hover * 0.9;
        letter.inner.rotation.y = letter.hover * 0.45 * lean;
        letter.inner.rotation.z = letter.hover * Math.sin(time * 9 + letter.z) * 0.06;
        letter.outer.scale.setScalar(1 + letter.hover * 0.14);
        const close = smoothstep(9, 0, Math.abs(distance));
        letter.front.color.copy(cold).multiplyScalar(1 + close * 0.35).lerp(hot, letter.hover);
      });
      rings.forEach((ring) => {
        const on = smoothstep(28, 6, cameraTarget.z - ring.z);
        ring.material.color.copy(ringColor).multiplyScalar(0.12 + on * (2.2 + Math.sin(time * 3 + ring.z) * 0.25));
      });
    },
  };
}
