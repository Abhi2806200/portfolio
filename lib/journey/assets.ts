import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { FULLSCREEN_VERTEX, RGBE_DECODE_FRAGMENT } from "./shaders";

const MODEL_PATH = "/journey/model/";
const CAR_SCALE = 2.05;

function gltfLoader() {
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
}

export async function loadModel(name: string): Promise<THREE.Group> {
  const gltf = await gltfLoader().loadAsync(`${MODEL_PATH}${name}.glb`);
  gltf.scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const material = object.material as THREE.MeshStandardMaterial;
    material.envMapIntensity = 0.5;
    object.castShadow = !material.transparent;
    object.receiveShadow = true;
  });
  return gltf.scene;
}

export async function loadCarModel(): Promise<THREE.Group> {
  const gltf = await gltfLoader().loadAsync(`${MODEL_PATH}car.glb`);
  gltf.scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const material = object.material as THREE.MeshStandardMaterial;
    material.envMapIntensity = 0.45;
    material.normalScale.set(1, 1);
    material.userData.ownEnvIntensity = true;
    [material.map, material.normalMap, material.aoMap, material.roughnessMap].forEach((texture) => {
      if (texture) texture.anisotropy = 8;
    });
    object.castShadow = true;
    object.receiveShadow = true;
  });
  const model = new THREE.Group();
  model.add(gltf.scene);
  model.scale.setScalar(CAR_SCALE);
  model.position.y = 0.315 * CAR_SCALE;
  model.rotation.y = Math.PI;
  return model;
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
