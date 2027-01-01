import * as THREE from "three";
import type { Kit } from "../kit";
import type { Chapter } from "./types";

export function buildLink(kit: Kit, group: THREE.Group): Chapter {
  const { materials: m } = kit;
  kit.plane(900, 116, m.sea, 0, -0.6, -450, group);

  const tower = new THREE.Group();
  tower.position.set(0, 0, -442);
  tower.rotation.y = Math.PI / 2;
  group.add(tower);
  const legGeometry = new THREE.BoxGeometry(1.4, 32, 1.8);
  [-1, 1].forEach((side) => {
    const leg = new THREE.Mesh(legGeometry, m.stone);
    leg.position.set(side * 3.2, 26, 0);
    leg.rotation.z = side * 0.14;
    leg.castShadow = true;
    tower.add(leg);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 12, 2), m.stone);
    base.position.set(side * 5.5, 6, 0);
    tower.add(base);
  });
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.3, 24, 4), m.stone);
  spire.position.y = 52;
  spire.rotation.y = Math.PI / 4;
  spire.castShadow = true;
  tower.add(spire);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(600, 1, 12), m.stone);
  deck.position.set(0, 12, -442);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);
  const piers: number[][] = [];
  for (let x = -300; x <= 300; x += 24) if (Math.abs(x) > 8) piers.push([x, -1, -442, 2, 13, 2]);
  kit.instanced(piers, m.stone, group);

  const cablePoints: number[] = [];
  for (let k = 0; k < 14; k++) {
    const y = 40 + k * 1.5;
    [-1, 1].forEach((direction) =>
      [-1, 1].forEach((side) => cablePoints.push(0, y, -442, direction * (18 + k * 7), 12.6, -442 + side * 5.5)),
    );
  }
  const cableGeometry = new THREE.BufferGeometry();
  cableGeometry.setAttribute("position", new THREE.Float32BufferAttribute(cablePoints, 3));
  const cables = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 });
  group.add(new THREE.LineSegments(cableGeometry, cables));

  const white = new THREE.Color(1, 1, 1);
  return {
    update({ horizon }) {
      if (group.visible) cables.color.copy(horizon).lerp(white, 0.4);
    },
  };
}
