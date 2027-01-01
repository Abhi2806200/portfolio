import * as THREE from "three";
import { roundRect, type Kit } from "../kit";
import { randomBetween as rnd } from "../math";
import type { WallIcon, WallLinkRow } from "../sceneData";
import type { LinkTarget, PickableChapter } from "./types";

const CAMERA_LANE = 9;

const ICON_PATHS: Record<WallIcon, string> = {
  email: "M4 6h16v12H4zM4 7l8 6 8-6",
  whatsapp: "M12 3.5a8.5 8.5 0 00-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1012 3.5z",
  github:
    "M9 19c-4 1.3-4-2-6-2.5M15 21v-3.4a3 3 0 00-.8-2.3c2.7-.3 5.5-1.3 5.5-6a4.6 4.6 0 00-1.3-3.2 4.3 4.3 0 00-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 00-6 0C6.6 2.6 5.6 3 5.6 3a4.3 4.3 0 00-.1 3.2A4.6 4.6 0 004.2 9.4c0 4.6 2.8 5.6 5.5 6a3 3 0 00-.8 2.3V21",
  linkedin:
    "M4 9h3v11H4zM5.5 4a1.6 1.6 0 110 3.2 1.6 1.6 0 010-3.2zM10 9h3v1.6c.5-1 1.6-1.8 3.2-1.8 3 0 3.8 2 3.8 4.6V20h-3v-5.8c0-1.4-.3-2.6-1.8-2.6s-2.2 1.1-2.2 2.6V20h-3z",
  resume: "M7 3h7l4 4v14H7zM14 3v4h4M12 10v7m0 0l-3-3m3 3l3-3",
};

interface Tile extends LinkTarget {
  group: THREE.Group;
  mesh: THREE.Mesh;
  index: number;
}

export function buildContact(kit: Kit, group: THREE.Group, title: string, links: WallLinkRow[]): PickableChapter {
  const { materials: m, color: c, mobile } = kit;
  kit.plane(140, 60, m.stone, 0, 0.02, -530, group);

  const heading = kit.word3D(title, 1.5, c(0x3b2a1f), c(0xc2602f), 0.3, 8);
  heading.group.position.set(0, 8.2, -529.6);
  group.add(heading.group);

  const post = new THREE.MeshStandardMaterial({ color: 0x2a2c33, roughness: 0.55, metalness: 0.2 });
  kit.tinted.push([post, 0.17]);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(24, 11, 1), m.gate);
  wall.position.set(0, 5.5, -531);
  wall.castShadow = true;
  wall.receiveShadow = true;
  group.add(wall);

  const glow = new THREE.MeshBasicMaterial({ color: c(0xffb070), toneMapped: false });
  [10.9, 0.2].forEach((y) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(24.2, 0.12, 0.12), glow);
    strip.position.set(0, y, -530.45);
    group.add(strip);
  });
  [-15, -9, 9, 15].forEach((x) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.2, 8), post);
    pole.position.set(x, 2.6, -518);
    pole.castShadow = true;
    group.add(pole);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), glow);
    lamp.position.set(x, 5.3, -518);
    group.add(lamp);
  });

  const buildings: number[][] = [];
  for (let i = 0; i < (mobile ? 18 : 34); i++) {
    const angle = rnd(0, Math.PI);
    const width = rnd(6, 10);
    const x = Math.cos(angle) * rnd(30, 56);
    const clear = CAMERA_LANE + width / 2;
    buildings.push([
      Math.abs(x) < clear ? Math.sign(x || 1) * clear : x,
      0,
      -536 - Math.sin(angle) * rnd(8, 18),
      width,
      rnd(6, 16),
      rnd(6, 10),
      rnd(0, 1),
      rnd(0.85, 1.1),
    ]);
  }
  kit.instanced(buildings, m.facade, group, kit.box, kit.facadePalette);

  const body = kit.fonts.body;
  const tiles: Tile[] = links.map(([label, url, icon], index) => {
    const holder = new THREE.Group();
    holder.position.set(-8 + index * 4, 4.1, -529.9);
    group.add(holder);
    const face = kit.canvasTexture(
      (x, w, h) => {
        x.fillStyle = "#f6eee3";
        roundRect(x, 8, 8, w - 16, h - 16, 70);
        x.fill();
        x.strokeStyle = "rgba(194,96,47,.85)";
        x.lineWidth = 6;
        roundRect(x, 14, 14, w - 28, h - 28, 64);
        x.stroke();
        x.strokeStyle = "#2a1e16";
        x.lineCap = "round";
        x.lineJoin = "round";
        x.save();
        x.translate(w / 2 - 120, h / 2 - 150);
        x.scale(10, 10);
        x.lineWidth = 1.3;
        x.stroke(new Path2D(ICON_PATHS[icon]));
        x.restore();
        x.fillStyle = "#5b4a3e";
        x.font = `500 46px ${body}`;
        x.textAlign = "center";
        x.fillText(label, w / 2, h - 58);
      },
      512,
      512,
    );
    const side = new THREE.MeshStandardMaterial({ color: c(0xe9dccb), roughness: 0.7 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(3.1, 3.1, 0.35), [
      side,
      side,
      side,
      side,
      new THREE.MeshBasicMaterial({ map: face, toneMapped: false }),
      side,
    ]);
    holder.add(mesh);
    return { group: holder, mesh, url, index };
  });

  let hovered: Tile | null = null;
  return {
    pick(ray, progress) {
      hovered = null;
      if (!group.visible || progress <= 0.82) return null;
      const hits = ray.intersectObjects(
        tiles.map((tile) => tile.mesh),
        false,
      );
      if (hits.length) hovered = tiles.find((tile) => tile.mesh === hits[0].object) ?? null;
      return hovered;
    },
    clearHover() {
      hovered = null;
    },
    update({ time }) {
      if (!group.visible) return;
      tiles.forEach((tile) => {
        const active = tile === hovered;
        tile.group.rotation.y = Math.sin(time * 0.7 + tile.index) * 0.12 + (active ? Math.sin(time * 4) * 0.08 : 0);
        tile.group.position.y = 4.1 + Math.sin(time * 1.2 + tile.index) * 0.08 + (active ? 0.25 : 0);
      });
    },
  };
}
