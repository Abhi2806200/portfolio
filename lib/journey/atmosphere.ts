import * as THREE from "three";
import { JOURNEY, LIGHT_SCALE } from "./config";
import type { Kit } from "./kit";
import { SKY_FRAGMENT, SKY_VERTEX } from "./shaders";

type MoodColor = "top" | "horizon" | "fog" | "ground" | "building" | "sun";

export type Mood = Record<MoodColor, THREE.Color> & { sunIntensity: number };

interface MoodKey extends Mood {
  at: number;
}

export interface Atmosphere {
  mood: Mood;
  sun: THREE.DirectionalLight;
  sunDirection: THREE.Vector3;
  applyMood(progress: number): void;
  follow(camera: THREE.Camera, target: THREE.Vector3, progress: number): void;
  setTime(time: number): void;
  usePostProcessing(): void;
}

const COLORS: MoodColor[] = ["top", "horizon", "fog", "ground", "building", "sun"];
const SUN_OFFSET = new THREE.Vector3(-26, 22, -30);

export function createAtmosphere(kit: Kit): Atmosphere {
  const { scene, color: c, materials: m, mobile } = kit;
  scene.fog = new THREE.Fog(0xffffff, 40, 260);
  const fog = scene.fog;

  const uniforms = {
    ct: { value: 0 },
    sg: { value: 0 },
    top: { value: new THREE.Color() },
    hor: { value: new THREE.Color() },
    sunDir: { value: new THREE.Vector3(0, 0.1, -1) },
    sunCol: { value: new THREE.Color() },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(900, 32, 16),
    new THREE.ShaderMaterial({
      uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
    }),
  );
  sky.renderOrder = -1;
  scene.add(sky);

  const hemisphere = new THREE.HemisphereLight(0xffffff, 0x888888, 0.9 * LIGHT_SCALE);
  scene.add(hemisphere);
  const sun = new THREE.DirectionalLight(0xffffff, 2 * LIGHT_SCALE);
  sun.castShadow = true;
  const shadowSize = mobile ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  const keys: MoodKey[] = JOURNEY.moods.map(([at, top, horizon, fogColor, ground, building, sunColor, sunIntensity]) => ({
    at,
    top: c(top),
    horizon: c(horizon),
    fog: c(fogColor),
    ground: c(ground),
    building: c(building),
    sun: c(sunColor),
    sunIntensity,
  }));
  const mood: Mood = {
    top: new THREE.Color(),
    horizon: new THREE.Color(),
    fog: new THREE.Color(),
    ground: new THREE.Color(),
    building: new THREE.Color(),
    sun: new THREE.Color(),
    sunIntensity: 2,
  };
  const white = new THREE.Color(1, 1, 1);
  const grey = new THREE.Color(0.82, 0.84, 0.88);
  const sea = c(0x1f5266);

  return {
    mood,
    sun,
    sunDirection: uniforms.sunDir.value,
    applyMood(progress) {
      let i = 0;
      while (i < keys.length - 2 && progress > keys[i + 1].at) i++;
      const from = keys[i];
      const to = keys[i + 1];
      let t = Math.min(1, Math.max(0, (progress - from.at) / (to.at - from.at)));
      t = t * t * (3 - 2 * t);
      COLORS.forEach((key) => mood[key].copy(from[key]).lerp(to[key], t));
      mood.sunIntensity = from.sunIntensity + (to.sunIntensity - from.sunIntensity) * t;

      uniforms.top.value.copy(mood.top);
      uniforms.hor.value.copy(mood.horizon);
      fog.color.copy(mood.fog);
      m.building.color.copy(mood.building);
      m.facade.color.copy(mood.building);
      m.gate.color.copy(mood.building);
      m.stone.color.copy(mood.building).multiply(grey);
      m.ground.color.copy(mood.building).multiply(grey);
      m.road.color.copy(mood.building);
      m.sea.color.copy(sea).lerp(mood.top, 0.25).lerp(mood.horizon, 0.12);
      kit.tinted.forEach(([material, level]) => material.color.copy(mood.building).multiplyScalar(level));
      hemisphere.color.copy(mood.top).lerp(mood.horizon, 0.5).lerp(white, 0.25);
      hemisphere.groundColor.copy(mood.building).multiplyScalar(0.6);
      hemisphere.intensity = (0.55 + mood.sunIntensity * 0.18) * (scene.environment ? 0.6 : 1) * LIGHT_SCALE;
      sun.color.copy(mood.sun);
      sun.intensity = mood.sunIntensity * LIGHT_SCALE;
      uniforms.sunCol.value.copy(mood.sun);

      const far = progress > 0.47 && progress < 0.6 ? 150 : progress > 0.9 ? 120 : 300;
      fog.far += (far - fog.far) * 0.05;
      fog.near = fog.far * 0.18;
    },
    follow(camera, target, progress) {
      sky.position.copy(camera.position);
      sun.position.copy(target).add(SUN_OFFSET);
      sun.target.position.copy(target);
      if (progress < 0.12) uniforms.sunDir.value.set(-0.15, 0.05, -1);
      else uniforms.sunDir.value.copy(SUN_OFFSET).normalize();
    },
    setTime(time) {
      uniforms.ct.value = time;
    },
    usePostProcessing() {
      uniforms.sg.value = 1;
    },
  };
}
