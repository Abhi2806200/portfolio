import * as THREE from "three";
import { roundRect, type Kit } from "../kit";
import { randomBetween as rnd } from "../math";
import type { JobRow } from "../sceneData";
import type { Chapter } from "./types";

export const MILESTONE_Z = [-206, -232, -258, -284];

interface ExperienceDom {
  items: HTMLElement[];
  marker: HTMLElement | null;
}

function drawSign(kit: Kit, job: JobRow, index: number) {
  const display = kit.fonts.display;
  const body = kit.fonts.body;
  const [period, role, company] = job;
  return kit.canvasTexture(
    (x, w, h) => {
      x.fillStyle = "#fbf7ef";
      x.fillRect(0, 0, w, h);
      x.fillStyle = "#f0a13a";
      x.fillRect(0, 0, w, 18);
      roundRect(x, 48, 62, 190, 140, 22);
      x.fill();
      x.fillStyle = "#1b1d21";
      x.font = `400 104px ${display}, sans-serif`;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(String(index + 1).padStart(2, "0"), 143, 136);
      x.textAlign = "left";
      x.textBaseline = "alphabetic";
      x.fillStyle = "#4a4d54";
      x.font = `500 46px ${body}`;
      x.fillText(period, 272, 120);
      x.fillStyle = "#1b1d21";
      x.font = `500 44px ${body}`;
      x.fillText(company, 272, 180);
      let size = 96;
      x.font = `300 ${size}px ${display}, sans-serif`;
      while (x.measureText(role).width > w - 96 && size > 40) {
        size -= 4;
        x.font = `300 ${size}px ${display}, sans-serif`;
      }
      x.fillText(role, 48, 360 + (96 - size) * 0.3);
      if (index === 0) {
        x.fillStyle = "#1f9d55";
        roundRect(x, 48, 440, 300, 64, 32);
        x.fill();
        x.fillStyle = "#fff";
        x.font = `600 36px ${body}`;
        x.fillText("Current", 92, 484);
      }
    },
    1024,
    654,
  );
}

export function buildExperience(kit: Kit, group: THREE.Group, jobs: JobRow[], dom: ExperienceDom): Chapter {
  const { materials: m } = kit;
  kit.plane(7, 130, m.road, 0, 0.02, -240, group);
  const dashes: number[][] = [];
  for (let z = -180; z > -300; z -= 4) dashes.push([0, 0.03, z, 0.14, 0.01, 1.8]);
  kit.instanced(dashes, m.white, group);
  kit.instanced(
    [-3.4, 3.4].map((x) => [x, 0, -240, 0.3, 0.18, 130]),
    m.stone,
    group,
  );

  const post = kit.standard(0xf4f1ea, { flatShading: false, roughness: 0.8 });
  jobs.forEach((job, index) => {
    const sign = new THREE.Group();
    sign.position.set(0.4, 0, MILESTONE_Z[index]);
    group.add(sign);
    [-3.9, 3.9].forEach((x) => {
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 7, 0.22), post);
      pole.position.set(x, 3.5, -0.12);
      pole.castShadow = true;
      sign.add(pole);
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 0.2), post);
    bar.position.set(0, 6.6, -0.12);
    sign.add(bar);
    const board = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.1, 0.16), post);
    board.position.y = 5.2;
    board.castShadow = true;
    sign.add(board);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(4.7, 3.0),
      new THREE.MeshBasicMaterial({ map: drawSign(kit, job, index), toneMapped: false }),
    );
    face.position.set(0, 5.2, 0.085);
    sign.add(face);
  });

  const buildings: number[][] = [];
  for (let z = -185; z > -300; z -= rnd(7, 12)) {
    [-1, 1].forEach((side) => {
      if (Math.random() < 0.85) buildings.push([side * rnd(11, 24), 0, z, rnd(5, 9), rnd(6, 18), rnd(5, 8), 0, rnd(0.85, 1.1)]);
    });
  }
  kit.instanced(buildings, m.facade, group, kit.box, kit.facadePalette);

  const trunks: number[][] = [];
  for (let z = -188; z > -300; z -= 9) {
    [-1, 1].forEach((side) => {
      if (side < 0 && MILESTONE_Z.some((milestone) => Math.abs(milestone - z) < 7)) return;
      trunks.push([side * 7, 0, z + rnd(-2, 2), 0.2, 2.2, 0.2]);
    });
  }
  kit.instanced(trunks, m.trunk, group);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.4, 0), kit.standard(0xffffff), trunks.length);
  const dummy = new THREE.Object3D();
  trunks.forEach((trunk, i) => {
    dummy.position.set(trunk[0], 3.2, trunk[2]);
    dummy.scale.setScalar(rnd(0.8, 1.2));
    dummy.rotation.set(rnd(0, 3), rnd(0, 3), 0);
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
  });
  crowns.castShadow = true;
  const leaf = new THREE.Color();
  trunks.forEach((_, i) => {
    leaf.setHSL(rnd(0.24, 0.33), rnd(0.35, 0.5), rnd(0.26, 0.36));
    crowns.setColorAt(i, leaf);
  });
  group.add(crowns);

  let activeJob = -1;
  let markerTop = -1;
  return {
    update({ progress, cameraTarget }) {
      let job = 0;
      if (progress > 0.31 && progress < 0.47) {
        job = MILESTONE_Z.findIndex((z) => z < cameraTarget.z - 3);
        if (job < 0) job = MILESTONE_Z.length - 1;
      }
      if (job !== activeJob) {
        activeJob = job;
        dom.items.forEach((item, i) => item.classList.toggle("act", i === job));
      }
      const current = dom.items[job];
      if (dom.marker && current) {
        const top = current.offsetTop + 4;
        if (Math.abs(top - markerTop) > 0.5) {
          markerTop = top;
          dom.marker.style.top = `${top}px`;
        }
      }
    },
  };
}
