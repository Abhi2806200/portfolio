import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { SceneFonts } from "./sceneData";
import {
  SURFACE_FRAGMENT_HEAD,
  SURFACE_MAP_FRAGMENT,
  SURFACE_NORMAL_FRAGMENT,
  SURFACE_VERTEX_BODY,
  SURFACE_VERTEX_HEAD,
} from "./shaders";

export type InstanceRow = readonly number[];
export type Draw = (context: CanvasRenderingContext2D, width: number, height: number) => void;

export interface Letter {
  texture: THREE.CanvasTexture;
  width: number;
}

export interface Word3D {
  group: THREE.Group;
  letters: THREE.Group[];
  width: number;
}

interface SurfaceOptions {
  side?: [THREE.Texture, THREE.Texture, THREE.Texture];
  sideScale?: [number, number, number];
  top?: THREE.Texture;
  topNormal?: THREE.Texture;
  topScale?: number;
  gain?: number;
  normalStrength?: number;
  key: string;
}

export interface Materials {
  building: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  ground: THREE.MeshStandardMaterial;
  road: THREE.MeshStandardMaterial;
  trunk: THREE.MeshStandardMaterial;
  sea: THREE.MeshStandardMaterial;
  light: THREE.MeshBasicMaterial;
  window: THREE.MeshBasicMaterial;
  white: THREE.MeshBasicMaterial;
  gate: THREE.MeshStandardMaterial;
  facade: THREE.MeshStandardMaterial;
}

export interface Kit {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  mobile: boolean;
  fonts: SceneFonts;
  materials: Materials;
  tinted: Array<[THREE.MeshStandardMaterial, number]>;
  box: THREE.BoxGeometry;
  facadePalette: THREE.Color[];
  color(hex: THREE.ColorRepresentation): THREE.Color;
  standard(hex: THREE.ColorRepresentation, params?: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial;
  instanced(
    rows: readonly InstanceRow[],
    material: THREE.Material,
    parent: THREE.Object3D,
    geometry?: THREE.BufferGeometry,
    palette?: THREE.Color[],
  ): THREE.InstancedMesh;
  plane(
    width: number,
    depth: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D,
  ): THREE.Mesh;
  letter(char: string): Letter;
  glyphMaterial(texture: THREE.Texture, color: THREE.Color): THREE.MeshBasicMaterial;
  layerStack(size: number, offsets: readonly number[], lift?: number): THREE.BufferGeometry;
  word3D(
    text: string,
    size: number,
    front: THREE.Color,
    side: THREE.Color,
    depth?: number,
    layers?: number,
  ): Word3D;
  canvasTexture(draw: Draw, width: number, height: number): THREE.CanvasTexture;
  dispose(): void;
}

export function roundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D is not available");
  return context;
}

function toLinear(hex: THREE.ColorRepresentation) {
  return new THREE.Color(hex).convertSRGBToLinear();
}

function withSurface<T extends THREE.MeshStandardMaterial>(material: T, options: SurfaceOptions): T {
  const defines: Record<string, number> = {};
  if (options.side) defines.WSIDE = 1;
  if (options.top) defines.WTOP = 1;
  if (options.topNormal) defines.WTOPN = 1;
  material.defines = { ...(material.defines ?? {}), ...defines };
  material.onBeforeCompile = (program) => {
    Object.assign(program.uniforms, {
      tTop: { value: options.top ?? null },
      tTopN: { value: options.topNormal ?? null },
      tS0: { value: options.side?.[0] ?? null },
      tS1: { value: options.side?.[1] ?? null },
      tS2: { value: options.side?.[2] ?? null },
      topS: { value: options.topScale ?? 4 },
      sideS: { value: new THREE.Vector3(...(options.sideScale ?? [30, 30, 20])) },
      wg: { value: options.gain ?? 1 },
      nStr: { value: options.normalStrength ?? 1 },
    });
    program.vertexShader = program.vertexShader
      .replace("void main() {", SURFACE_VERTEX_HEAD)
      .replace("#include <project_vertex>", SURFACE_VERTEX_BODY);
    program.fragmentShader = program.fragmentShader
      .replace("void main() {", SURFACE_FRAGMENT_HEAD)
      .replace("#include <map_fragment>", SURFACE_MAP_FRAGMENT)
      .replace("#include <normal_fragment_maps>", SURFACE_NORMAL_FRAGMENT);
  };
  material.customProgramCacheKey = () => JSON.stringify(defines) + options.key;
  material.needsUpdate = true;
  return material;
}

function ashlarTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const x = context2d(canvas);
  x.fillStyle = "#b9ab95";
  x.fillRect(0, 0, 512, 512);
  const rows = 4;
  const rowHeight = 512 / rows;
  for (let r = 0; r < rows; r++) {
    let bx = r % 2 ? -64 : 0;
    while (bx < 512) {
      const bw = 96 + Math.random() * 80;
      const t = Math.random();
      x.fillStyle = `rgb(${(214 + t * 24) | 0},${(200 + t * 22) | 0},${(176 + t * 20) | 0})`;
      x.fillRect(bx + 3, r * rowHeight + 3, bw - 6, rowHeight - 6);
      for (let k = 0; k < 260; k++) {
        x.fillStyle = Math.random() < 0.5 ? "rgba(90,70,45,.07)" : "rgba(255,255,255,.08)";
        x.fillRect(
          bx + 3 + Math.random() * (bw - 6),
          r * rowHeight + 3 + Math.random() * (rowHeight - 6),
          2 + Math.random() * 5,
          1 + Math.random() * 3,
        );
      }
      const shade = x.createLinearGradient(0, r * rowHeight, 0, r * rowHeight + rowHeight);
      shade.addColorStop(0, "rgba(255,255,255,.12)");
      shade.addColorStop(1, "rgba(60,45,30,.14)");
      x.fillStyle = shade;
      x.fillRect(bx + 3, r * rowHeight + 3, bw - 6, rowHeight - 6);
      bx += bw;
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = anisotropy;
  return texture;
}

export function createKit(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  fonts: SceneFonts,
  mobile: boolean,
): Kit {
  const disposables = new Set<{ dispose(): void }>();
  const track = <T extends { dispose(): void }>(item: T): T => {
    disposables.add(item);
    return item;
  };

  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textureLoader = new THREE.TextureLoader();
  const tiled = (file: string) => {
    const texture = track(textureLoader.load(`/journey/tex/${file}`));
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = anisotropy;
    return texture;
  };
  const facade = [tiled("fac0.jpg"), tiled("fac1.jpg"), tiled("fac2.jpg")] as [THREE.Texture, THREE.Texture, THREE.Texture];
  const asphalt = tiled("asph.jpg");
  const asphaltNormal = tiled("asph_n.jpg");
  const paving = tiled("pave.jpg");
  const pavingNormal = tiled("pave_n.jpg");
  const ashlar = track(ashlarTexture(anisotropy));

  const road = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  const ground = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
  const stone = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShading: true });
  const materials: Materials = {
    building: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0, flatShading: true }),
    stone: withSurface(stone, { top: paving, topNormal: pavingNormal, topScale: 2.6, gain: 1.25, normalStrength: 1, key: "stone" }),
    ground: withSurface(ground, { top: paving, topNormal: pavingNormal, topScale: 3.2, gain: 1.2, normalStrength: 1, key: "ground" }),
    road: withSurface(road, { top: asphalt, topNormal: asphaltNormal, topScale: 5, gain: 0.72, normalStrength: 0.8, key: "road" }),
    trunk: new THREE.MeshStandardMaterial({ color: toLinear(0x5b4232), roughness: 0.95 }),
    sea: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18, metalness: 0.35 }),
    light: new THREE.MeshBasicMaterial({ color: toLinear(0xffe2b0).multiplyScalar(4), toneMapped: false }),
    window: new THREE.MeshBasicMaterial({
      color: toLinear(0xffd59a).multiplyScalar(2.2),
      toneMapped: false,
      transparent: true,
      opacity: 0.9,
    }),
    white: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
    gate: withSurface(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), {
      side: [ashlar, ashlar, ashlar],
      sideScale: [5, 5, 5],
      top: ashlar,
      topScale: 5,
      gain: 1,
      key: "gate",
    }),
    facade: withSurface(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0 }), {
      side: facade,
      sideScale: [34, 34, 20],
      top: asphalt,
      topScale: 12,
      gain: 1.7,
      key: "fac",
    }),
  };
  Object.values(materials).forEach(track);

  const box = track(new THREE.BoxGeometry(1, 1, 1));
  box.translate(0, 0.5, 0);
  const facadePalette = ["#ffffff", "#f4ece0", "#e9eef2", "#f6eadb", "#eef0ea", "#f2e4d2"].map(toLinear);

  const glyphMaterial = (texture: THREE.Texture, color: THREE.Color) =>
    new THREE.MeshBasicMaterial({
      map: texture,
      color,
      transparent: true,
      alphaTest: 0.35,
      depthWrite: true,
      fog: true,
      toneMapped: false,
      side: THREE.DoubleSide,
      forceSinglePass: true,
    });
  const stacks = new Map<string, THREE.BufferGeometry>();
  const layerStack = (size: number, offsets: readonly number[], lift = 0) => {
    const key = `${size}|${lift}|${offsets.join(",")}`;
    const cached = stacks.get(key);
    if (cached) return cached;
    const planes = offsets.map((z) => new THREE.PlaneGeometry(size, size).translate(0, lift, z));
    const merged = planes.length === 1 ? planes[0] : mergeGeometries(planes);
    if (merged !== planes[0]) planes.forEach((plane) => plane.dispose());
    stacks.set(key, track(merged));
    return merged;
  };
  const letters = new Map<string, Letter>();
  const displayFont = fonts.display;
  const measure = context2d(document.createElement("canvas"));
  const letter = (char: string): Letter => {
    const cached = letters.get(char);
    if (cached) return cached;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const x = context2d(canvas);
    x.fillStyle = "#fff";
    x.font = `300 210px ${displayFont}, sans-serif`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(char, 128, 140);
    const texture = track(new THREE.CanvasTexture(canvas));
    texture.anisotropy = 4;
    measure.font = `300 210px ${displayFont}, sans-serif`;
    const entry = { texture, width: measure.measureText(char).width / 210 };
    letters.set(char, entry);
    return entry;
  };

  const kit: Kit = {
    renderer,
    scene,
    mobile,
    fonts,
    materials,
    tinted: [],
    box,
    facadePalette,
    color: toLinear,
    standard: (hex, params = {}) =>
      track(new THREE.MeshStandardMaterial({ color: toLinear(hex), roughness: 0.75, flatShading: true, ...params })),
    instanced(rows, material, parent, geometry = box, palette) {
      const mesh = new THREE.InstancedMesh(geometry, material, rows.length);
      const dummy = new THREE.Object3D();
      const tint = new THREE.Color();
      rows.forEach((row, i) => {
        dummy.position.set(row[0], row[1], row[2]);
        dummy.scale.set(row[3], row[4], row[5]);
        dummy.rotation.set(0, row[6] || 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        if (palette) {
          tint
            .copy(palette[(Math.abs(Math.round(row[0] * 7.31 + row[2] * 3.17)) + i) % palette.length])
            .multiplyScalar(row[7] || 1);
        } else {
          tint.setScalar(row[7] || 1);
        }
        mesh.setColorAt(i, tint);
      });
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      parent.add(mesh);
      return mesh;
    },
    plane(width, depth, material, x, y, z, parent) {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, y, z);
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    },
    letter,
    glyphMaterial,
    layerStack,
    word3D(text, size, front, side, depth = 0.25, layers = 7) {
      const group = new THREE.Group();
      const groups: THREE.Group[] = [];
      let cursor = 0;
      const items = [...text].map((char) => {
        const glyph = char === " " ? null : letter(char);
        const item = { char, glyph, width: glyph ? glyph.width : 0.38, x: cursor };
        cursor += item.width * size + size * 0.08;
        return item;
      });
      const width = cursor - size * 0.08;
      const offsets = Array.from({ length: layers - 1 }, (_, k) => (k / (layers - 1)) * depth);
      const sideGeometry = layerStack(size, offsets);
      const frontGeometry = layerStack(size, [depth]);
      items.forEach((item) => {
        if (!item.glyph) return;
        const letterGroup = new THREE.Group();
        letterGroup.add(new THREE.Mesh(sideGeometry, glyphMaterial(item.glyph.texture, side)));
        letterGroup.add(new THREE.Mesh(frontGeometry, glyphMaterial(item.glyph.texture, front)));
        letterGroup.position.x = item.x + (item.width * size) / 2 - width / 2;
        group.add(letterGroup);
        groups.push(letterGroup);
      });
      return { group, letters: groups, width };
    },
    canvasTexture(draw, width, height) {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      draw(context2d(canvas), width, height);
      const texture = track(new THREE.CanvasTexture(canvas));
      texture.anisotropy = 8;
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    },
    dispose() {
      disposables.forEach((item) => item.dispose());
      disposables.clear();
      letters.clear();
    },
  };
  return kit;
}
