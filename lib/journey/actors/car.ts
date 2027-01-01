import * as THREE from "three";
import type { Kit } from "../kit";

export interface Car {
  group: THREE.Group;
  body: THREE.Group;
  paint: THREE.MeshStandardMaterial;
  wheels: THREE.Group[];
  model: THREE.Object3D | null;
}

export function createCar(kit: Kit): Car {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const smooth = { flatShading: false };
  const paint = kit.standard(0xe9573f, { roughness: 0.35, metalness: 0.3, ...smooth });
  const dark = kit.standard(0x1b1b1f, { roughness: 0.5, ...smooth });
  const chrome = kit.standard(0xc9ccd2, { roughness: 0.25, metalness: 0.9, ...smooth });
  const tyre = kit.standard(0x141414, { roughness: 0.9, ...smooth });
  const glass = new THREE.MeshStandardMaterial({
    color: kit.color(0x9fb8c8),
    roughness: 0.05,
    metalness: 0.3,
    transparent: true,
    opacity: 0.75,
  });
  const tail = new THREE.MeshBasicMaterial({ color: kit.color(0xff3a2a), toneMapped: false });
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    body.add(mesh);
  };
  add(new THREE.BoxGeometry(1.7, 0.5, 3.6), paint, 0, 0.58, 0);
  add(new THREE.BoxGeometry(1.46, 0.5, 1.9), glass, 0, 1.08, 0.15);
  add(new THREE.BoxGeometry(1.52, 0.08, 1.66), paint, 0, 1.36, 0.2);
  [-1, 1].forEach((side) => {
    add(new THREE.BoxGeometry(0.06, 0.52, 0.1), paint, side * 0.73, 1.08, -0.78);
    add(new THREE.BoxGeometry(0.06, 0.52, 0.1), paint, side * 0.73, 1.08, 1.08);
  });
  add(new THREE.BoxGeometry(1.74, 0.16, 0.12), dark, 0, 0.4, -1.8);
  add(new THREE.BoxGeometry(1.74, 0.16, 0.12), dark, 0, 0.4, 1.8);
  add(new THREE.BoxGeometry(0.9, 0.08, 0.04), chrome, 0, 0.56, -1.81);
  [-1, 1].forEach((side) => {
    add(new THREE.BoxGeometry(0.34, 0.12, 0.04), kit.materials.light, side * 0.6, 0.66, -1.81);
    add(new THREE.BoxGeometry(0.32, 0.1, 0.04), tail, side * 0.6, 0.68, 1.81);
  });
  const wheels = [
    [-0.82, -1.15],
    [0.82, -1.15],
    [-0.82, 1.15],
    [0.82, 1.15],
  ].map(([x, z]) => {
    const wheel = new THREE.Group();
    wheel.position.set(x, 0.32, z);
    body.add(wheel);
    const rubber = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 18), tyre);
    rubber.rotation.z = Math.PI / 2;
    rubber.castShadow = true;
    wheel.add(rubber);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 10), chrome);
    hub.rotation.z = Math.PI / 2;
    wheel.add(hub);
    return wheel;
  });
  return { group, body, paint, wheels, model: null };
}

export function attachCarModel(car: Car, model: THREE.Object3D) {
  car.body.children.forEach((child) => (child.visible = false));
  car.body.add(model);
  car.model = model;
}
