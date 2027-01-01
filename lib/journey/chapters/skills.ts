import * as THREE from "three";
import { SKILL_BOARD } from "../config";
import { roundRect, type Kit } from "../kit";
import { randomBetween as rnd, smoothstep } from "../math";
import type { SkillGroupRow } from "../sceneData";
import type { Chapter } from "./types";

const BOARD_Z = [-322, -346, -370];
const CLOTH_COLORS = [0xd9543c, 0xe8a23c, 0x3c7fa0, 0xc23c6a, 0x5e8a3c];

interface Board {
  group: THREE.Group;
  material: THREE.MeshBasicMaterial;
  z: number;
}

function drawBoard(kit: Kit, [title, caption, items]: SkillGroupRow) {
  const display = kit.fonts.display;
  const body = kit.fonts.body;
  return kit.canvasTexture(
    (x, w, h) => {
      x.fillStyle = "#fbf3ea";
      roundRect(x, 0, 0, w, h, 36);
      x.fill();
      x.fillStyle = "#b0573b";
      x.fillRect(0, 0, w, 14);
      x.fillStyle = "#1b1d21";
      x.font = `300 92px ${display}, sans-serif`;
      x.fillText(title, 54, 140);
      x.font = `500 36px ${body}`;
      x.fillStyle = "#6a4a40";
      x.fillText(caption, 56, 200);
      const compact = items.length > 6;
      const size = compact ? 34 : 40;
      const pill = compact ? 54 : 62;
      const step = compact ? 66 : 78;
      const pad = compact ? 19 : 22;
      let cx = 54;
      let cy = compact ? 250 : 270;
      x.font = `500 ${size}px ${body}`;
      items.forEach((item) => {
        const width = x.measureText(item).width + pad * 2;
        if (cx + width > w - 40) {
          cx = 54;
          cy += step;
        }
        x.fillStyle = "#f1dccb";
        roundRect(x, cx, cy, width, pill, pill / 2);
        x.fill();
        x.fillStyle = "#3a2420";
        x.fillText(item, cx + pad, cy + pill * 0.69);
        cx += width + 12;
      });
    },
    1024,
    560,
  );
}

export function buildSkills(kit: Kit, group: THREE.Group, skillGroups: SkillGroupRow[], items: HTMLElement[]): Chapter {
  const { materials: m, mobile } = kit;
  kit.plane(8, 100, m.road, 0, 0.02, -345, group);

  const buildings: number[][] = [];
  const balconies: number[][] = [];
  const lit: number[][] = [];
  for (let z = -300; z > -388; z -= rnd(5, 8)) {
    [-1, 1].forEach((side) => {
      const width = rnd(5, 8);
      const height = rnd(9, 18);
      buildings.push([side * (4.2 + width / 2), 0, z, width, height, rnd(5, 7.5), 0, rnd(0.82, 1.08)]);
      for (let y = 3; y < height - 1; y += 3) {
        balconies.push([side * 4.4, y, z, 0.9, 0.18, rnd(3, 5), 0, rnd(0.7, 0.9)]);
        if (Math.random() < 0.5) lit.push([side * 4.2, y + 0.6, z + rnd(-1.5, 1.5), 0.05, 1, 0.8]);
      }
    });
  }
  kit.instanced(buildings, m.facade, group, kit.box, kit.facadePalette);
  kit.instanced(balconies, m.stone, group);
  const windows = kit.instanced(lit, m.window, group);
  windows.castShadow = false;

  const wirePoints: number[] = [];
  for (let k = 0; k < (mobile ? 16 : 34); k++) {
    const z = rnd(-300, -388);
    const y = rnd(5, 11);
    const z2 = z + rnd(-6, 6);
    wirePoints.push(-4.3, y, z, 0, y - 1.2, (z + z2) / 2, 0, y - 1.2, (z + z2) / 2, 4.3, y + rnd(-1, 1), z2);
  }
  const wires = new THREE.BufferGeometry();
  wires.setAttribute("position", new THREE.Float32BufferAttribute(wirePoints, 3));
  group.add(new THREE.LineSegments(wires, new THREE.LineBasicMaterial({ color: 0x2a1d1a, transparent: true, opacity: 0.6 })));

  for (let k = 0; k < (mobile ? 14 : 30); k++) {
    const side = Math.random() < 0.5 ? -1 : 1;
    const cloth = new THREE.Mesh(
      new THREE.PlaneGeometry(rnd(0.6, 1.2), rnd(0.8, 1.4)),
      kit.standard(CLOTH_COLORS[k % CLOTH_COLORS.length], { side: THREE.DoubleSide }),
    );
    cloth.position.set(side * rnd(3, 3.8), rnd(4, 10), rnd(-300, -388));
    cloth.rotation.y = Math.PI / 2;
    group.add(cloth);
  }

  const clear = mobile ? SKILL_BOARD.clear.mobile : SKILL_BOARD.clear.desktop;
  const shown = clear + SKILL_BOARD.fadeOut;
  const boards: Board[] = skillGroups.map((row, i) => {
    const board = new THREE.Group();
    board.position.set(0.3, 4.9, BOARD_Z[i]);
    group.add(board);
    const material = new THREE.MeshBasicMaterial({
      map: drawBoard(kit, row),
      transparent: true,
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    board.add(new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.84), material));
    const ropes = new THREE.BufferGeometry();
    ropes.setAttribute("position", new THREE.Float32BufferAttribute([-2.4, 1.4, 0, -4.4, 2.9, 0, 2.4, 1.4, 0, 3.8, 2.9, 0], 3));
    board.add(new THREE.LineSegments(ropes, new THREE.LineBasicMaterial({ color: 0x2a1d1a, transparent: true, opacity: 0.8 })));
    return { group: board, material, z: BOARD_Z[i] };
  });

  let lastFlicker = 0;
  const flicker = new THREE.Color();
  return {
    update({ time, progress, cameraTarget, reducedMotion }) {
      if (group.visible && !reducedMotion && time - lastFlicker > 0.18) {
        lastFlicker = time;
        for (let k = 0; k < 3; k++) {
          const index = (Math.random() * windows.count) | 0;
          flicker.setScalar(Math.random() < 0.3 ? 0.12 : rnd(0.7, 1.1));
          windows.setColorAt(index, flicker);
        }
        if (windows.instanceColor) windows.instanceColor.needsUpdate = true;
      }

      let active = 0;
      if (progress > 0.47 && progress < 0.6) {
        const ahead = boards.findIndex((board) => cameraTarget.z - board.z >= shown);
        active = ahead < 0 ? boards.length - 1 : ahead;
      }
      items.forEach((item, i) => item.classList.toggle("act", i === active));

      boards.forEach((board) => {
        const distance = cameraTarget.z - board.z;
        const opacity = smoothstep(SKILL_BOARD.fadeIn[0], SKILL_BOARD.fadeIn[1], distance) * smoothstep(clear, shown, distance);
        board.material.opacity = opacity;
        board.group.visible = opacity > 0.01;
        board.group.position.y = 4.9 + (1 - opacity) * (distance < shown ? SKILL_BOARD.liftNear : SKILL_BOARD.liftFar);
      });
    },
  };
}
