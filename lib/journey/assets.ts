import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { FULLSCREEN_VERTEX, RGBE_DECODE_FRAGMENT } from "./shaders";

const MODEL_PATH = "/journey/model/";
const CAR_VERTICES = 18830;
const CAR_INDICES = 57162;
const CAR_SCALE = 2.05;

async function fetchBuffer(file: string): Promise<ArrayBuffer> {
  const response = await fetch(MODEL_PATH + file);
  if (!response.ok) throw new Error(`Failed to load ${file}`);
  return response.arrayBuffer();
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
