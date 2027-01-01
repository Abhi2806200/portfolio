import type * as THREE from "three";

export interface Frame {
  time: number;
  delta: number;
  progress: number;
  scroll: number;
  camera: THREE.PerspectiveCamera;
  cameraTarget: THREE.Vector3;
  pointer: { x: number; y: number };
  hover: boolean;
  reducedMotion: boolean;
  horizon: THREE.Color;
  ground: THREE.Color;
  postProcessing: boolean;
}

export interface LinkTarget {
  url: string;
}

export interface PickableChapter extends Chapter {
  pick(ray: THREE.Raycaster, progress: number): LinkTarget | null;
  clearHover(): void;
}

export interface Chapter {
  update(frame: Frame): void;
}
