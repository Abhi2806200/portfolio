import * as THREE from "three";
import type { Kit } from "../kit";
import { randomBetween as rnd } from "../math";

function archShape(width: number, height: number, openingWidth: number, openingHeight: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2, height);
  shape.lineTo(-width / 2, height);
  shape.lineTo(-width / 2, 0);
  const hole = new THREE.Path();
  hole.moveTo(-openingWidth / 2, 0);
  hole.lineTo(-openingWidth / 2, openingHeight - openingWidth / 2);
  hole.absarc(0, openingHeight - openingWidth / 2, openingWidth / 2, Math.PI, 0, true);
  hole.lineTo(openingWidth / 2, 0);
  hole.lineTo(-openingWidth / 2, 0);
  shape.holes.push(hole);
  return shape;
}

function extrude(shape: THREE.Shape, depth: number) {
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 20 });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

export function buildAbout(kit: Kit, group: THREE.Group) {
  const { materials: m, color: c, mobile } = kit;
  kit.plane(60, 52, m.stone, 0, 0.015, -158, group);

  const heading = kit.word3D("ABOUT ME", 2.6, c(0xffffff), c(0x9c8f80), 0.22, 6);
  heading.group.rotation.x = -Math.PI / 2;
  heading.group.position.set(0, 0.03, -146);
  group.add(heading.group);

  const gate = new THREE.Group();
  gate.position.set(0, 0, -180);
  group.add(gate);
  gate.add(new THREE.Mesh(extrude(archShape(15, 17, 6.2, 12), 5), m.stone));
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(extrude(archShape(7.5, 11, 2.8, 7), 4.2), m.stone);
    wing.position.x = side * 11.25;
    gate.add(wing);
  });
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.8, 5.4), m.stone);
  parapet.position.y = 17.4;
  gate.add(parapet);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(9, 2, 4), m.stone);
  cap.position.y = 18.8;
  gate.add(cap);
  for (let k = -3; k <= 3; k++) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.3), m.stone);
    merlon.position.set(k * 1.2, 20.1, 2);
    gate.add(merlon);
  }
  gate.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  const buildings: number[][] = [];
  for (let i = 0; i < (mobile ? 16 : 30); i++) {
    const side = Math.random() < 0.5 ? -1 : 1;
    buildings.push([side * rnd(26, 60), 0, rnd(-140, -200), rnd(6, 12), rnd(8, 26), rnd(6, 12), 0, rnd(0.85, 1.1)]);
  }
  kit.instanced(buildings, m.facade, group, kit.box, kit.facadePalette);
}
