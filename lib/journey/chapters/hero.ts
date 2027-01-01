import * as THREE from "three";
import type { Kit } from "../kit";
import { randomBetween as rnd, smoothstep } from "../math";
import type { Chapter } from "./types";

interface ScatteredLetter {
  letter: THREE.Group;
  base: THREE.Vector3;
  direction: THREE.Vector3;
  spin: THREE.Vector3;
}

export interface HeroChapter extends Chapter {
  sea: THREE.Mesh;
  title: THREE.Group;
}

export function buildHero(kit: Kit, group: THREE.Group, roleText: string): HeroChapter {
  const { materials: m, color: c, mobile } = kit;

  const first = kit.word3D("ABHISHEK", 3.1, c(0xffffff), c(0xb08a62), 0.35, 8);
  const last = kit.word3D("AGNIHOTRI", 3.1, c(0xffffff), c(0xb08a62), 0.35, 8);
  const role = kit.word3D(roleText.toUpperCase(), 1.05, c(0xffffff), c(0xd59ab0), 0.12, 4);
  const title = new THREE.Group();
  title.position.set(0, 12.5, -38);
  first.group.position.y = 2.2;
  last.group.position.y = -1.4;
  role.group.position.y = -4.2;
  title.add(first.group, last.group, role.group);
  group.add(title);
  const scattered: ScatteredLetter[] = [...first.letters, ...last.letters, ...role.letters].map((letter) => ({
    letter,
    base: letter.position.clone(),
    direction: new THREE.Vector3(rnd(-1, 1), rnd(-0.3, 1), rnd(0.2, 1.2)).normalize().multiplyScalar(rnd(14, 34)),
    spin: new THREE.Vector3(rnd(-3, 3), rnd(-3, 3), rnd(-2, 2)),
  }));

  kit.plane(800, 14, m.ground, 0, 0, 6, group);
  const sea = kit.plane(900, 100, m.sea, 0, -0.6, -48, group);
  sea.receiveShadow = true;
  kit.instanced([[0, 0, -0.4, 120, 0.55, 0.6]], m.stone, group);

  const rocks: number[][] = [];
  for (let x = -60; x < 60; x += 1.2) {
    for (let r = 0; r < 2; r++) {
      rocks.push([x + rnd(-0.3, 0.3), -0.5 + rnd(0, 0.2), -1.6 - r * 1.1 + rnd(-0.2, 0.2), 1, 1, 1, rnd(0, 6), rnd(0.85, 1.1)]);
    }
  }
  const rockMesh = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.6), m.stone, rocks.length);
  const dummy = new THREE.Object3D();
  rocks.forEach((rock, i) => {
    dummy.position.set(rock[0], rock[1], rock[2]);
    dummy.rotation.set(rnd(0, 6), rock[6], rnd(0, 6));
    dummy.scale.setScalar(rnd(0.8, 1.1));
    dummy.updateMatrix();
    rockMesh.setMatrixAt(i, dummy.matrix);
    rockMesh.setColorAt(i, new THREE.Color().setScalar(rock[7]));
  });
  rockMesh.castShadow = true;
  rockMesh.receiveShadow = true;
  group.add(rockMesh);

  const lamps: number[][] = [];
  const lampHeads: number[][] = [];
  for (let x = -55; x <= 55; x += 10) {
    lamps.push([x, 0, 1.2, 0.08, 4.2, 0.08]);
    lampHeads.push([x, 4.2, 0.9, 0.25, 0.12, 0.6]);
  }
  kit.instanced(lamps, m.building, group);
  kit.instanced(lampHeads, m.light, group);

  const buildings: number[][] = [];
  for (let i = 0; i < (mobile ? 60 : 110); i++) {
    const angle = rnd(-1.25, 1.25);
    const radius = rnd(118, 150);
    const x = Math.sin(angle) * radius * 1.25;
    const z = -28 - Math.cos(angle) * radius * 0.9;
    if (Math.abs(x) < 16 && z > -150) continue;
    const height = angle > 0.55 ? rnd(10, 26) : rnd(14, 54);
    buildings.push([x, 0, z, rnd(5, 10), height, rnd(5, 10), rnd(0, 1.5), rnd(0.85, 1.1)]);
  }
  for (let i = 0; i < (mobile ? 14 : 26); i++) {
    buildings.push([rnd(-18, 18), 0, rnd(-150, -175), rnd(5, 9), rnd(14, 34), rnd(5, 9), 0, rnd(0.85, 1.05)]);
  }
  kit.instanced(buildings, m.facade, group, kit.box, kit.facadePalette);

  const necklace: number[] = [];
  for (let i = 0; i < 160; i++) {
    const angle = -1.2 + (i / 159) * 2.4;
    const radius = 104;
    if (Math.abs(Math.sin(angle) * radius * 1.25) < 16) continue;
    necklace.push(Math.sin(angle) * radius * 1.25, 1.2, -28 - Math.cos(angle) * radius * 0.9);
  }
  const necklaceGeometry = new THREE.BufferGeometry();
  necklaceGeometry.setAttribute("position", new THREE.Float32BufferAttribute(necklace, 3));
  const glow = kit.canvasTexture(
    (x, w, h) => {
      const gradient = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gradient.addColorStop(0, "rgba(255,240,210,1)");
      gradient.addColorStop(0.3, "rgba(255,210,150,.6)");
      gradient.addColorStop(1, "rgba(255,200,140,0)");
      x.fillStyle = gradient;
      x.fillRect(0, 0, w, h);
    },
    64,
    64,
  );
  const necklaceMaterial = new THREE.PointsMaterial({
    map: glow,
    size: 3.2,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: 0xffffff,
    opacity: 0.9,
  });
  group.add(new THREE.Points(necklaceGeometry, necklaceMaterial));

  return {
    sea,
    title,
    update({ time, progress }) {
      const spread = smoothstep(0.012, 0.075, progress);
      scattered.forEach((item) => {
        item.letter.position.copy(item.base).addScaledVector(item.direction, spread);
        item.letter.rotation.set(item.spin.x * spread, item.spin.y * spread, item.spin.z * spread);
        item.letter.children.forEach((child) => {
          if (child instanceof THREE.Mesh) (child.material as THREE.Material).opacity = 1 - spread;
        });
      });
      title.position.y = 12.5 + Math.sin(time * 0.6) * 0.15;
    },
  };
}
