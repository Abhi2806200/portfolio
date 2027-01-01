import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { FULLSCREEN_VERTEX, RGBE_DECODE_FRAGMENT } from "./shaders";

const MODEL_PATH = "/journey/model/";
const CAR_VERTICES = 18830;
const CAR_INDICES = 57162;
const CAR_SCALE = 2.05;

type Triple = [number, number, number];

interface PackedMaterial {
  c: [number, number, number, number];
  r: number;
  mt: number;
  e?: Triple;
  b?: boolean | number;
}

interface PackedMesh {
  p: number;
  v: number;
  no?: number | null;
  co?: number | null;
  m: number;
  i: number;
  ic: number;
  i32?: boolean | number;
  c: Triple;
  s: Triple;
}

interface PackedNode {
  name?: string;
  translation?: Triple;
  rotation?: [number, number, number, number];
  scale?: Triple;
  mesh?: number | null;
  children?: number[];
}

interface PackedHeader {
  mats: PackedMaterial[];
  meshes: PackedMesh[];
  nodes: PackedNode[];
  roots: number[];
}

async function fetchBuffer(file: string): Promise<ArrayBuffer> {
  const response = await fetch(MODEL_PATH + file);
  if (!response.ok) throw new Error(`Failed to load ${file}`);
  return response.arrayBuffer();
}

export async function fetchPackedModel(name: string): Promise<ArrayBuffer> {
  const buffer = await fetchBuffer(`${name}.bin`);
  if (buffer.byteLength <= 8 || new DataView(buffer).getUint32(0, true) >= buffer.byteLength) {
    throw new Error(`Invalid model ${name}`);
  }
  return buffer;
}

export function parsePackedModel(buffer: ArrayBuffer): THREE.Group {
  const bytes = new Uint8Array(buffer);
  const headerLength = new DataView(buffer).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + headerLength))) as PackedHeader;
  const base = 4 + headerLength;

  const materials = header.mats.map((entry) => {
    const [r, g, b, a] = entry.c;
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(r, g, b),
      roughness: entry.r,
      metalness: entry.mt,
      envMapIntensity: 0.5,
    });
    if (entry.e) material.emissive = new THREE.Color(...entry.e);
    if (entry.b) {
      material.transparent = true;
      material.opacity = a;
      material.depthWrite = false;
    }
    return material;
  });

  const buildMesh = (entry: PackedMesh) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Int16Array(buffer, base + entry.p, entry.v * 3), 3, true));
    if (entry.no != null) {
      geometry.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(buffer, base + entry.no, entry.v * 3), 3, true));
    }
    let material = materials[entry.m];
    if (entry.co != null) {
      geometry.setAttribute("color", new THREE.BufferAttribute(new Uint8Array(buffer, base + entry.co, entry.v * 3), 3, true));
      material = material.clone();
      material.vertexColors = true;
    }
    const indices = entry.i32
      ? new Uint32Array(buffer, base + entry.i, entry.ic)
      : new Uint16Array(buffer, base + entry.i, entry.ic);
    geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    if (entry.no == null) geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.fromArray(entry.c);
    mesh.scale.fromArray(entry.s);
    mesh.castShadow = !material.transparent;
    mesh.receiveShadow = true;
    return mesh;
  };

  const buildNode = (index: number): THREE.Group => {
    const node = header.nodes[index];
    const group = new THREE.Group();
    group.name = node.name ?? "";
    if (node.translation) group.position.fromArray(node.translation);
    if (node.rotation) group.quaternion.fromArray(node.rotation);
    if (node.scale) group.scale.fromArray(node.scale);
    if (typeof node.mesh === "number") group.add(buildMesh(header.meshes[node.mesh]));
    (node.children ?? []).forEach((child) => group.add(buildNode(child)));
    return group;
  };

  const root = new THREE.Group();
  header.roots.forEach((index) => root.add(buildNode(index)));
  return root;
}

export async function loadModel(name: string): Promise<THREE.Group> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(`${MODEL_PATH}${name}.glb`);
  gltf.scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const material = object.material as THREE.MeshStandardMaterial;
    material.envMapIntensity = 0.5;
    object.castShadow = !material.transparent;
    object.receiveShadow = true;
  });
  return gltf.scene;
}

function loadTexture(loader: THREE.TextureLoader, file: string, srgb: boolean): Promise<THREE.Texture> {
  return new Promise((resolve, reject) =>
    loader.load(
      MODEL_PATH + file,
      (texture) => {
        texture.flipY = false;
        texture.anisotropy = 8;
        if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
        resolve(texture);
      },
      undefined,
      reject,
    ),
  );
}

export async function loadCarMesh(): Promise<THREE.Mesh> {
  const loader = new THREE.TextureLoader();
  const [buffer, diffuse, orm, normal] = await Promise.all([
    fetchBuffer("car.bin"),
    loadTexture(loader, "c-d.jpg", true),
    loadTexture(loader, "c-orm.jpg", false),
    loadTexture(loader, "c-n.jpg", false),
  ]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(buffer, 0, CAR_VERTICES * 3), 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(buffer, CAR_VERTICES * 12, CAR_VERTICES * 3), 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(buffer, CAR_VERTICES * 24, CAR_VERTICES * 2), 2));
  geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(buffer, CAR_VERTICES * 32, CAR_INDICES), 1));
  const material = new THREE.MeshStandardMaterial({
    map: diffuse,
    aoMap: orm,
    roughnessMap: orm,
    metalnessMap: orm,
    normalMap: normal,
    envMapIntensity: 0.45,
    color: new THREE.Color(0.78, 0.78, 0.78),
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.scale.setScalar(CAR_SCALE);
  mesh.position.y = 0.315 * CAR_SCALE;
  mesh.rotation.y = Math.PI;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export async function loadEnvironment(renderer: THREE.WebGLRenderer): Promise<THREE.Texture> {
  const response = await fetch(`${MODEL_PATH}sky.png`);
  if (!response.ok) throw new Error("Failed to load sky.png");
  const bitmap = await createImageBitmap(await response.blob(), {
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });
  const encoded = new THREE.Texture(bitmap);
  encoded.colorSpace = THREE.NoColorSpace;
  encoded.minFilter = THREE.NearestFilter;
  encoded.magFilter = THREE.NearestFilter;
  encoded.generateMipmaps = false;
  encoded.flipY = false;
  encoded.needsUpdate = true;

  const decoded = new THREE.WebGLRenderTarget(bitmap.width, bitmap.height, {
    type: THREE.HalfFloatType,
    depthBuffer: false,
  });
  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    uniforms: { t: { value: encoded } },
    vertexShader: FULLSCREEN_VERTEX,
    fragmentShader: RGBE_DECODE_FRAGMENT,
    depthTest: false,
    depthWrite: false,
  });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(geometry, material));
  const previous = renderer.getRenderTarget();
  renderer.setRenderTarget(decoded);
  renderer.render(scene, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1));
  renderer.setRenderTarget(previous);

  decoded.texture.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromEquirectangular(decoded.texture).texture;

  encoded.dispose();
  bitmap.close();
  decoded.dispose();
  geometry.dispose();
  material.dispose();
  pmrem.dispose();
  return environment;
}
