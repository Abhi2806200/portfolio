import * as THREE from "three";
import { roundRect, type Kit } from "../kit";
import { randomBetween as rnd } from "../math";
import type { ProjectRow } from "../sceneData";
import type { LinkTarget, PickableChapter } from "./types";

const CARD_SPACING = 11.5;
const CARD_TURN = 0.38;
const CARD_HEIGHT = 82.2;
const CARD_DEPTH = -455;

function place(index: number, count: number): readonly [number, number, number, number] {
  const offset = index - (count - 1) / 2;
  const side = Math.abs(offset);
  return [offset * CARD_SPACING, CARD_HEIGHT - side * 0.6, CARD_DEPTH + side * 5, -offset * CARD_TURN];
}

interface Card extends LinkTarget {
  inner: THREE.Group;
  hits: THREE.Object3D[];
  index: number;
  tiltX: number;
  tiltY: number;
}

function drawCaption(kit: Kit, [title, , tech, url, label]: ProjectRow, index: number) {
  const display = kit.fonts.display;
  const body = kit.fonts.body;
  return kit.canvasTexture(
    (x, w) => {
      x.fillStyle = "#f6eee3";
      x.fillRect(0, 0, w, 270);
      x.fillStyle = "#c2602f";
      x.font = `300 30px ${display}, sans-serif`;
      x.fillText(String(index + 1).padStart(2, "0"), 40, 58);
      x.fillStyle = "#2a1e16";
      x.font = `300 60px ${display}, sans-serif`;
      x.fillText(title, 40, 128);
      let cx = 40;
      x.font = `500 28px ${body}`;
      tech.forEach((item) => {
        const width = x.measureText(item).width + 32;
        x.fillStyle = "rgba(194,96,47,.12)";
        roundRect(x, cx, 160, width, 46, 23);
        x.fill();
        x.fillStyle = "#5b4a3e";
        x.fillText(item, cx + 16, 192);
        cx += width + 10;
      });
      x.font = `600 28px ${body}`;
      if (!label) return;
      const labelWidth = x.measureText(label).width + 44;
      x.fillStyle = url ? "#c9622f" : "rgba(91,74,62,.14)";
      roundRect(x, w - labelWidth - 40, 152, labelWidth, 62, 31);
      x.fill();
      x.fillStyle = url ? "#ffffff" : "#5b4a3e";
      x.fillText(label, w - labelWidth - 18, 193);
    },
    1024,
    270,
  );
}

export function buildProjects(
  kit: Kit,
  group: THREE.Group,
  projects: ProjectRow[],
  items: HTMLElement[],
  onAsset: () => void,
): PickableChapter {
  const { materials: m, mobile } = kit;
  const cloudTexture = kit.canvasTexture(
    (x, w, h) => {
      for (let k = 0; k < 9; k++) {
        const cx = rnd(w * 0.25, w * 0.75);
        const cy = rnd(h * 0.4, h * 0.62);
        const radius = rnd(w * 0.12, w * 0.24);
        const gradient = x.createRadialGradient(cx, cy, 0, cx, cy, radius);
        gradient.addColorStop(0, "rgba(255,255,255,.95)");
        gradient.addColorStop(0.6, "rgba(255,255,255,.55)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = gradient;
        x.fillRect(0, 0, w, h);
      }
    },
    256,
    256,
  );
  cloudTexture.colorSpace = THREE.LinearSRGBColorSpace;
  const cloudMaterial = new THREE.SpriteMaterial({
    map: cloudTexture,
    transparent: true,
    depthWrite: false,
    fog: false,
    color: 0xffffff,
  });
  for (let k = 0; k < (mobile ? 60 : 130); k++) {
    const cloud = new THREE.Sprite(cloudMaterial);
    cloud.position.set(rnd(-90, 90), rnd(54, 70), rnd(-380, -560));
    const scale = rnd(16, 40);
    cloud.scale.set(scale, scale * 0.55, 1);
    group.add(cloud);
  }

  const loader = new THREE.TextureLoader();
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 30, 4), m.white);
  const cards: Card[] = projects.map((project, index) => {
    const [x, y, z, turn] = place(index, projects.length);
    const holder = new THREE.Group();
    holder.position.set(x, y, z);
    holder.rotation.y = turn;
    group.add(holder);
    const inner = new THREE.Group();
    holder.add(inner);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 7.6, 0.25),
      new THREE.MeshStandardMaterial({ color: kit.color(0xefe4d4), roughness: 0.6, metalness: 0 }),
    );
    frame.position.y = -0.9;
    inner.add(frame);

    const screenMaterial = new THREE.MeshBasicMaterial({ color: 0xdddddd, toneMapped: false });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.7), screenMaterial);
    screen.position.set(0, 0.45, 0.13);
    inner.add(screen);
    loader.load(
      project[1],
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        screenMaterial.map = texture;
        screenMaterial.color.set(0xffffff);
        screenMaterial.needsUpdate = true;
        onAsset();
      },
      undefined,
      onAsset,
    );

    const caption = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 2.37),
      new THREE.MeshBasicMaterial({ map: drawCaption(kit, project, index), toneMapped: false }),
    );
    caption.position.set(0, -3.2, 0.13);
    inner.add(caption);

    [-4, 4].forEach((ropeX) => {
      const line = rope.clone();
      line.position.set(ropeX, 18, 0);
      holder.add(line);
    });
    return { inner, hits: [frame, screen, caption], url: project[3], index, tiltX: 0, tiltY: 0 };
  });

  const white = new THREE.Color(1, 1, 1);
  const scale = new THREE.Vector3();
  let hovered: Card | null = null;

  return {
    pick(ray, progress) {
      hovered = null;
      if (!group.visible || progress <= 0.66 || progress >= 0.8) return null;
      const hits = ray.intersectObjects(
        cards.flatMap((card) => card.hits),
        false,
      );
      if (hits.length) hovered = cards.find((card) => card.hits.includes(hits[0].object)) ?? null;
      return hovered?.url ? hovered : null;
    },
    clearHover() {
      hovered = null;
    },
    update({ time, pointer, horizon, postProcessing }) {
      items.forEach((item, i) => item.classList.toggle("act", hovered?.index === i));
      if (!group.visible) return;
      cards.forEach((card) => {
        const active = card === hovered;
        card.tiltX += ((active ? -pointer.y * 0.25 : 0) - card.tiltX) * 0.12;
        card.tiltY += ((active ? pointer.x * 0.35 : 0) - card.tiltY) * 0.12;
        card.inner.rotation.set(card.tiltX, card.tiltY, 0);
        card.inner.position.y = Math.sin(time * 0.8 + card.index * 1.7) * 0.25;
        card.inner.scale.lerp(scale.setScalar(active ? 1.04 : 1), 0.15);
      });
      cloudMaterial.color.copy(horizon).lerp(white, postProcessing ? 0.25 : 0.55);
    },
  };
}
