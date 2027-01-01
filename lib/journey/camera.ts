import * as THREE from "three";
import { JOURNEY, type OffsetKey } from "./config";
import { smoothstep } from "./math";

export interface CameraPath {
  sample(progress: number, position: THREE.Vector3, target: THREE.Vector3): void;
}

function ease(t: number) {
  return t * t * (3 - 2 * t);
}

export function createCameraPath(): CameraPath {
  const keys = JOURNEY.cam;
  const positions = new THREE.CatmullRomCurve3(
    keys.map(([, position]) => new THREE.Vector3(...position)),
    false,
    "centripetal",
  );
  const targets = new THREE.CatmullRomCurve3(
    keys.map(([, , target]) => new THREE.Vector3(...target)),
    false,
    "centripetal",
  );
  const at = (progress: number, curve: THREE.CatmullRomCurve3, out: THREE.Vector3) => {
    let i = 0;
    while (i < keys.length - 2 && progress > keys[i + 1][0]) i++;
    const t = Math.min(1, Math.max(0, (progress - keys[i][0]) / (keys[i + 1][0] - keys[i][0])));
    curve.getPoint((i + (t * 0.35 + ease(t) * 0.65)) / (keys.length - 1), out);
  };
  return {
    sample(progress, position, target) {
      at(progress, positions, position);
      at(progress, targets, target);
    },
  };
}

export function keyframeValue(keys: readonly OffsetKey[], progress: number): number {
  if (progress <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (progress <= keys[i + 1][0]) {
      const t = (progress - keys[i][0]) / (keys[i + 1][0] - keys[i][0]);
      return keys[i][1] + (keys[i + 1][1] - keys[i][1]) * ease(t);
    }
  }
  return keys[keys.length - 1][1];
}

export function hurryEnding(progress: number, [from, reach, facade]: readonly [number, number, number]): number {
  if (progress <= from) return progress;
  if (progress <= reach) return from + ((progress - from) * (facade - from)) / (reach - from);
  return facade + ((progress - reach) * (1 - facade)) / (1 - reach);
}

export function leadProgress(
  progress: number,
  [from, reach, release, to, lead]: readonly [number, number, number, number, number],
): number {
  return progress + lead * (smoothstep(from, reach, progress) - smoothstep(release, to, progress));
}
