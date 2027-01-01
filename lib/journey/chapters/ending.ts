import * as THREE from "three";
import { LIGHT_SCALE, POINT_DECAY } from "../config";
import type { Kit } from "../kit";
import { randomBetween as rnd, smoothstep } from "../math";
import type { Chapter } from "./types";

const FACADE_Z = -565;
const FLOOR = 6.4;
const BACK_WALL = FACADE_Z - 9.25;
const BOOK_COLORS = [0x8c2f2a, 0x2f4f6f, 0xd8c9a8, 0x3f5a3a, 0x1f1f24, 0xb7843c, 0x5d3a5a];
const CODE_LINES = ["const journey = {", "  stack: ['React', 'Next.js'],", "  next: 'your project',", "};"];
const CODE_COLORS = ["#c792ea", "#7fdbca", "#c3e88d", "#c3c7d9"];

function drawPlaster(x: CanvasRenderingContext2D, w: number, h: number) {
  x.fillStyle = "#d9d1c5";
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    x.fillStyle = Math.random() < 0.5 ? "rgba(120,100,80,.035)" : "rgba(255,255,255,.05)";
    x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
}

function drawWood(x: CanvasRenderingContext2D, w: number, h: number) {
  const rows = 8;
  const plank = w / rows;
  const unit = w / 1024;
  for (let r = 0; r < rows; r++) {
    let y = -Math.random() * h;
    while (y < h) {
      const length = h * (0.35 + Math.random() * 0.4);
      const t = Math.random();
      x.fillStyle = `rgb(${(118 + t * 40) | 0},${(78 + t * 28) | 0},${(48 + t * 18) | 0})`;
      x.fillRect(r * plank, y, plank, length);
      for (let g = 0; g < 26; g++) {
        x.strokeStyle = `rgba(${(40 + Math.random() * 30) | 0},${(24 + Math.random() * 16) | 0},12,${0.08 + Math.random() * 0.14})`;
        x.lineWidth = (0.6 + Math.random() * 1.4) * unit;
        x.beginPath();
        const gx = r * plank + Math.random() * plank;
        x.moveTo(gx, y);
        for (let k = 0; k <= 12; k++) x.lineTo(gx + Math.sin(k * 0.9 + g) * 2.5 * unit, y + (length * k) / 12);
        x.stroke();
      }
      x.fillStyle = "rgba(20,12,6,.55)";
      x.fillRect(r * plank, y, plank, 2 * unit);
      y += length;
    }
    x.fillStyle = "rgba(20,12,6,.6)";
    x.fillRect(r * plank, 0, 2 * unit, h);
  }
}

function drawRug(x: CanvasRenderingContext2D, w: number, h: number) {
  x.fillStyle = "#3c4650";
  x.fillRect(0, 0, w, h);
  x.strokeStyle = "#c9b48a";
  x.lineWidth = 10;
  x.strokeRect(26, 26, w - 52, h - 52);
  x.lineWidth = 3;
  x.strokeRect(48, 48, w - 96, h - 96);
  for (let i = 0; i < 14000; i++) {
    x.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.04)";
    x.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
}

function drawCity(x: CanvasRenderingContext2D, w: number, h: number) {
  const sky = x.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#070b18");
  sky.addColorStop(0.62, "#1b2a4a");
  sky.addColorStop(1, "#3a3f5c");
  x.fillStyle = sky;
  x.fillRect(0, 0, w, h);
  x.fillStyle = "rgba(255,255,255,.8)";
  for (let i = 0; i < 70; i++) x.fillRect(Math.random() * w, Math.random() * h * 0.45, 1.5, 1.5);
  x.fillStyle = "#f3f0e2";
  x.beginPath();
  x.arc(w * 0.78, h * 0.18, 22, 0, 7);
  x.fill();
  const shades = ["#121a2c", "#0d1322", "#080c16"];
  for (let layer = 0; layer < 3; layer++) {
    let bx = -20;
    while (bx < w) {
      const bw = 40 + Math.random() * 90;
      const bh = h * (0.25 + Math.random() * 0.45) * (1 - layer * 0.18);
      const y = h - bh;
      x.fillStyle = shades[layer];
      x.fillRect(bx, y, bw, bh);
      for (let wy = y + 10; wy < h - 6; wy += 12) {
        for (let wx = bx + 6; wx < bx + bw - 6; wx += 10) {
          if (Math.random() >= 0.32) continue;
          x.fillStyle =
            Math.random() < 0.8
              ? `rgba(255,${(190 + Math.random() * 50) | 0},${(110 + Math.random() * 60) | 0},${0.5 + layer * 0.15})`
              : "rgba(180,210,255,.6)";
          x.fillRect(wx, wy, 5, 6);
        }
      }
      bx += bw + Math.random() * 12;
    }
  }
  const haze = x.createLinearGradient(0, h * 0.6, 0, h);
  haze.addColorStop(0, "rgba(255,170,110,0)");
  haze.addColorStop(1, "rgba(255,170,110,.18)");
  x.fillStyle = haze;
  x.fillRect(0, 0, w, h);
}

function drawArt(x: CanvasRenderingContext2D, w: number, h: number) {
  const paint = x.createLinearGradient(0, 0, w, h);
  paint.addColorStop(0, "#e9a15f");
  paint.addColorStop(1, "#3b5d8a");
  x.fillStyle = paint;
  x.fillRect(0, 0, w, h);
  x.fillStyle = "rgba(15,18,28,.85)";
  x.beginPath();
  x.moveTo(0, h);
  for (let i = 0; i <= 10; i++) x.lineTo((i * w) / 10, h * (0.55 + Math.sin(i * 1.7) * 0.1));
  x.lineTo(w, h);
  x.fill();
  x.fillStyle = "#f6e7c8";
  x.beginPath();
  x.arc(w * 0.65, h * 0.32, 28, 0, 7);
  x.fill();
}

function drawScreen(x: CanvasRenderingContext2D, w: number, h: number) {
  x.fillStyle = "#0e1220";
  x.fillRect(0, 0, w, h);
  x.fillStyle = "#161b2e";
  x.fillRect(0, 0, w, 26);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((dot, i) => {
    x.fillStyle = dot;
    x.beginPath();
    x.arc(18 + i * 18, 13, 5, 0, 7);
    x.fill();
  });
  x.font = "500 30px ui-monospace, monospace";
  CODE_LINES.forEach((line, i) => {
    x.fillStyle = CODE_COLORS[i];
    x.fillText(line, 40, 90 + i * 48);
  });
  x.fillStyle = "#c3c7d9";
  x.fillRect(40, 90 + 4 * 48 - 24, 14, 28);
}

export function buildEnding(kit: Kit, group: THREE.Group): Chapter {
  const c = kit.color;
  const surface = (hex: number, roughness = 0.7, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color: c(hex), roughness, metalness });
  const block = (
    width: number,
    height: number,
    depth: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    turn = 0,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    if (turn) mesh.rotation.y = turn;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const width = 44;
  const height = 26;
  const halfGap = 1.4;
  const sillTop = 6.8;
  const lintel = 9.3;
  const facade = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  kit.tinted.push([facade, 0.75]);
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(width / 2 - halfGap, height, 0.6), facade);
    wing.position.set((side * (width / 2 + halfGap)) / 2, height / 2, FACADE_Z);
    wing.castShadow = true;
    wing.receiveShadow = true;
    group.add(wing);
  });
  const below = new THREE.Mesh(new THREE.BoxGeometry(halfGap * 2, sillTop, 0.6), facade);
  below.position.set(0, sillTop / 2, FACADE_Z);
  group.add(below);
  const above = new THREE.Mesh(new THREE.BoxGeometry(halfGap * 2, height - lintel, 0.6), facade);
  above.position.set(0, lintel + (height - lintel) / 2, FACADE_Z);
  group.add(above);

  const windows: number[][] = [];
  for (let x = -19; x <= 19; x += 4.2) {
    for (let y = 1.6; y < 24; y += 3.6) {
      if (Math.abs(x) < 2 && y > 5 && y < 11) continue;
      windows.push([x, y, FACADE_Z + 0.33, 1.6, 1.8, 0.02, Math.random() < 0.25 ? 1 : 0.25]);
    }
  }
  const windowMesh = new THREE.InstancedMesh(
    kit.box,
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
    windows.length,
  );
  const dummy = new THREE.Object3D();
  const glow = new THREE.Color();
  windows.forEach((item, i) => {
    dummy.position.set(item[0], item[1] - 0.9, item[2]);
    dummy.scale.set(item[3], item[4], item[5]);
    dummy.updateMatrix();
    windowMesh.setMatrixAt(i, dummy.matrix);
    windowMesh.setColorAt(i, glow.setRGB(1, 0.82, 0.55).multiplyScalar(item[6]));
  });
  group.add(windowMesh);

  const plaster = kit.canvasTexture(drawPlaster, 512, 512);
  plaster.wrapS = plaster.wrapT = THREE.RepeatWrapping;
  plaster.repeat.set(3, 2);
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(8, 4.4, 9),
    new THREE.MeshStandardMaterial({ map: plaster, color: c(0xf2ece4), roughness: 0.95, side: THREE.BackSide }),
  );
  room.position.set(0, 8.6, FACADE_Z - 4.8);
  room.receiveShadow = true;
  group.add(room);

  const woodSize = kit.mobile ? 512 : 1024;
  const wood = kit.canvasTexture(drawWood, woodSize, woodSize);
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
  wood.repeat.set(4, 4.4);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 9),
    new THREE.MeshStandardMaterial({ map: wood, roughness: 0.42, metalness: 0.05 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, FLOOR + 0.005, FACADE_Z - 4.8);
  floor.receiveShadow = true;
  group.add(floor);

  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.5),
    new THREE.MeshStandardMaterial({ map: kit.canvasTexture(drawRug, 512, 384), roughness: 1 }),
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, FLOOR + 0.012, FACADE_Z - 6.9);
  rug.receiveShadow = true;
  group.add(rug);

  const view = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 2.2),
    new THREE.MeshBasicMaterial({ map: kit.canvasTexture(drawCity, 1024, 512), toneMapped: false, color: c(0x9aa4c0) }),
  );
  view.position.set(0, FLOOR + 2.35, BACK_WALL + 0.02);
  group.add(view);

  const frame = surface(0x2b2622, 0.5);
  block(3.8, 0.08, 0.12, frame, 0, FLOOR + 1.22, BACK_WALL + 0.06);
  block(3.8, 0.08, 0.12, frame, 0, FLOOR + 3.48, BACK_WALL + 0.06);
  [-1.86, 0, 1.86].forEach((x) => block(0.07, 2.3, 0.1, frame, x, FLOOR + 2.35, BACK_WALL + 0.06));
  block(4, 0.06, 0.3, surface(0xe8e1d6, 0.6), 0, FLOOR + 1.17, BACK_WALL + 0.14);

  const curtain = new THREE.MeshStandardMaterial({
    color: c(0xe9dfcf),
    roughness: 1,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.92,
  });
  [-2.25, 2.25].forEach((x) => {
    const geometry = new THREE.PlaneGeometry(0.75, 2.9, 24, 1);
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) positions.setZ(i, Math.sin(positions.getX(i) * 26) * 0.05);
    geometry.computeVertexNormals();
    const drape = new THREE.Mesh(geometry, curtain);
    drape.position.set(x, FLOOR + 2.2, BACK_WALL + 0.2);
    group.add(drape);
  });
  block(5.2, 0.04, 0.04, surface(0x222222, 0.4, 0.6), 0, FLOOR + 3.68, BACK_WALL + 0.22);

  const dimmed: Array<[THREE.PointLight, number]> = [];
  const pointLight = (hex: number, distance: number, x: number, y: number, z: number) => {
    const light = new THREE.PointLight(c(hex), 0, distance, POINT_DECAY);
    light.position.set(x, y, z);
    group.add(light);
    return light;
  };
  dimmed.push([pointLight(0x8fa6d8, 7, 0, FLOOR + 2.4, BACK_WALL + 0.6), 1.1]);

  const shelfX = -3.1;
  block(1.2, 2.6, 0.36, surface(0x6b4a33, 0.6), shelfX, FLOOR + 1.3, BACK_WALL + 0.2);
  const shelf = surface(0x7a5639, 0.6);
  const books: Array<{ matrix: THREE.Matrix4; color: THREE.Color }> = [];
  const place = new THREE.Object3D();
  for (let r = 0; r < 4; r++) {
    const y = FLOOR + 0.18 + r * 0.62;
    block(1.1, 0.03, 0.34, shelf, shelfX, y, BACK_WALL + 0.24);
    let x = shelfX - 0.5;
    while (x < shelfX + 0.45) {
      const bookWidth = 0.04 + Math.random() * 0.06;
      const bookHeight = 0.3 + Math.random() * 0.2;
      const color = BOOK_COLORS[(Math.random() * BOOK_COLORS.length) | 0];
      place.position.set(x + bookWidth / 2, y + 0.015 + bookHeight / 2, BACK_WALL + 0.27);
      place.rotation.set(0, 0, Math.random() < 0.15 ? 0.15 : 0);
      place.scale.set(bookWidth, bookHeight, 0.22);
      place.updateMatrix();
      books.push({ matrix: place.matrix.clone(), color: c(color) });
      x += bookWidth + 0.004;
    }
  }
  const bookMaterial = surface(0xffffff, 0.8);
  bookMaterial.polygonOffset = true;
  bookMaterial.polygonOffsetFactor = -1;
  bookMaterial.polygonOffsetUnits = -1;
  const bookMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bookMaterial, books.length);
  books.forEach((book, i) => {
    bookMesh.setMatrixAt(i, book.matrix);
    bookMesh.setColorAt(i, book.color);
  });
  bookMesh.castShadow = true;
  bookMesh.receiveShadow = true;
  group.add(bookMesh);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.42, 20), surface(0xc9c2b6, 0.5));
  pot.position.set(3.25, FLOOR + 0.21, BACK_WALL + 0.6);
  pot.castShadow = true;
  group.add(pot);
  const leafMaterial = new THREE.MeshStandardMaterial({ color: c(0x5c9a48), roughness: 0.6, side: THREE.DoubleSide });
  const leafGeometry = new THREE.PlaneGeometry(0.11, 0.5, 1, 4);
  const leafPositions = leafGeometry.attributes.position;
  for (let i = 0; i < leafPositions.count; i++) {
    const y = leafPositions.getY(i) + 0.25;
    leafPositions.setX(i, leafPositions.getX(i) * Math.sin(Math.min(1, y / 0.5) * Math.PI) * 1.2);
    leafPositions.setZ(i, y * y * 0.5);
  }
  leafGeometry.translate(0, 0.25, 0);
  leafGeometry.computeVertexNormals();
  for (let i = 0; i < 46; i++) {
    const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
    leaf.position.set(3.25, FLOOR + 0.4 + Math.random() * 0.6, BACK_WALL + 0.6);
    leaf.rotation.set(rnd(-0.9, 0.9), rnd(0, 6.3), rnd(-0.9, 0.9));
    leaf.scale.setScalar(rnd(0.8, 1.5));
    leaf.castShadow = true;
    group.add(leaf);
  }

  block(0.9, 1.2, 0.04, surface(0x1c1c1c, 0.5), 3.96, FLOOR + 2.3, FACADE_Z - 6.5, -Math.PI / 2);
  const painting = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 1.06),
    new THREE.MeshStandardMaterial({ map: kit.canvasTexture(drawArt, 300, 400), roughness: 0.7 }),
  );
  painting.position.set(3.93, FLOOR + 2.3, FACADE_Z - 6.5);
  painting.rotation.y = -Math.PI / 2;
  group.add(painting);

  block(2.8, 0.05, 1.15, new THREE.MeshStandardMaterial({ map: wood, color: c(0xcaa27e), roughness: 0.5 }), 0, FLOOR + 0.78, FACADE_Z - 7.6);
  const metal = surface(0x1b1b1d, 0.35, 0.7);
  [
    [-1.3, -0.5],
    [1.3, -0.5],
    [-1.3, 0.5],
    [1.3, 0.5],
  ].forEach(([x, z]) => block(0.05, 0.76, 0.05, metal, x, FLOOR + 0.38, FACADE_Z - 7.6 + z));

  block(1.5, 0.88, 0.04, surface(0x0b0b0c, 0.3, 0.4), 0, FLOOR + 1.36, FACADE_Z - 7.98);
  const monitor = new THREE.Mesh(
    new THREE.PlaneGeometry(1.44, 0.82),
    new THREE.MeshBasicMaterial({ map: kit.canvasTexture(drawScreen, 640, 360), toneMapped: false }),
  );
  monitor.position.set(0, FLOOR + 1.36, FACADE_Z - 7.955);
  group.add(monitor);
  block(0.06, 0.42, 0.06, metal, 0, FLOOR + 1.0, FACADE_Z - 8.02);
  block(0.36, 0.02, 0.22, metal, 0, FLOOR + 0.815, FACADE_Z - 7.98);
  block(0.95, 0.025, 0.3, surface(0x2a2a2e, 0.6), 0, FLOOR + 0.817, FACADE_Z - 7.45);
  block(0.07, 0.025, 0.11, surface(0x2a2a2e, 0.6), 0.62, FLOOR + 0.817, FACADE_Z - 7.45);

  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 16), surface(0xf1ede6, 0.4));
  mug.position.set(-0.75, FLOOR + 0.855, FACADE_Z - 7.35);
  mug.castShadow = true;
  group.add(mug);

  block(0.16, 0.02, 0.16, metal, -1.12, FLOOR + 0.815, FACADE_Z - 7.85);
  block(0.025, 0.5, 0.025, metal, -1.12, FLOOR + 1.05, FACADE_Z - 7.85).rotation.z = -0.25;
  block(0.025, 0.4, 0.025, metal, -0.98, FLOOR + 1.38, FACADE_Z - 7.82).rotation.z = 0.9;
  const shade = surface(0x1d1d1d, 0.4, 0.5);
  shade.side = THREE.DoubleSide;
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 20, 1, true), shade);
  lampShade.position.set(-0.82, FLOOR + 1.46, FACADE_Z - 7.8);
  lampShade.rotation.z = 0.7;
  group.add(lampShade);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 12, 8),
    new THREE.MeshBasicMaterial({ color: c(0xffd9a8).multiplyScalar(3), toneMapped: false }),
  );
  bulb.position.set(-0.79, FLOOR + 1.42, FACADE_Z - 7.8);
  group.add(bulb);

  const deskLamp = pointLight(0xffc48a, 6, -0.75, FLOOR + 1.35, FACADE_Z - 7.6);
  const screenGlow = pointLight(0x7fa8ff, 3.5, 0, FLOOR + 1.35, FACADE_Z - 7.5);

  const pendantShade = surface(0x1d1d1d, 0.5, 0.4);
  pendantShade.side = THREE.DoubleSide;
  const pendant = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.32, 0.24, 24, 1, true), pendantShade);
  pendant.position.set(0.2, FLOOR + 3.75, FACADE_Z - 6.6);
  group.add(pendant);
  block(0.01, 0.5, 0.01, metal, 0.2, FLOOR + 4.1, FACADE_Z - 6.6);
  const pendantBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 12, 8),
    new THREE.MeshBasicMaterial({ color: c(0xffe2b8).multiplyScalar(2.4), toneMapped: false }),
  );
  pendantBulb.position.set(0.2, FLOOR + 3.66, FACADE_Z - 6.6);
  group.add(pendantBulb);
  dimmed.push([pointLight(0xffe0bd, 6, 0, FLOOR + 2.1, FACADE_Z - 4.6), 0.9]);
  dimmed.push([pointLight(0xffd6a6, 9, 0.2, FLOOR + 3.5, FACADE_Z - 6.6), 1.6]);

  const cushion = surface(0x26282e, 0.85);
  const chrome = surface(0x18181a, 0.35, 0.6);
  const chair = new THREE.Group();
  chair.position.set(0, FLOOR, FACADE_Z - 6.62);
  group.add(chair);
  const part = (
    material: THREE.Material,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, 0);
    mesh.castShadow = true;
    chair.add(mesh);
  };
  part(cushion, 0.56, 0.09, 0.54, 0, 0.5, 0);
  part(cushion, 0.52, 0.62, 0.08, 0, 0.95, 0.26, -0.1);
  part(chrome, 0.05, 0.36, 0.05, 0, 0.27, 0);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    part(chrome, 0.04, 0.035, 0.34, Math.sin(angle) * 0.15, 0.08, Math.cos(angle) * 0.15, 0, angle);
  }
  [-0.3, 0.3].forEach((x) => {
    part(chrome, 0.04, 0.2, 0.04, x, 0.62, 0.02);
    part(cushion, 0.06, 0.04, 0.3, x, 0.73, 0.02);
  });

  return {
    update({ progress }) {
      const on = smoothstep(0.9, 0.97, progress);
      deskLamp.intensity = on * 2.6 * LIGHT_SCALE;
      screenGlow.intensity = on * 1.4 * LIGHT_SCALE;
      dimmed.forEach(([light, level]) => (light.intensity = on * level * LIGHT_SCALE));
    },
  };
}
