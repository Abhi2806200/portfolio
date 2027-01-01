export type SceneId =
  | "hero"
  | "welcome"
  | "tunnel"
  | "about"
  | "experience"
  | "skills"
  | "projects"
  | "contact"
  | "ending";

export type Vec3 = readonly [number, number, number];
export type Range = readonly [number, number];
export type CameraKey = readonly [number, Vec3, Vec3];
export type OffsetKey = readonly [number, number];
export type MoodKey = readonly [number, string, string, string, string, string, string, number];

export interface JourneyConfig {
  total: { desktop: number; mobile: number };
  ranges: Record<SceneId, Range>;
  cam: readonly CameraKey[];
  offset: readonly OffsetKey[];
  moods: readonly MoodKey[];
}

export const LIGHT_SCALE = Math.PI;
export const POINT_DECAY = 1;
export const MOBILE_WIDTH = 760;

export const MOBILE_BUDGET = {
  drawCalls: 200,
  triangles: 250_000,
  avatarShadow: false,
  loaderHead: false,
  freezeShadowsAfter: 0.87,
  recaptureShadowsAt: 0.95,
  endingCamera: [0.93, 0.95, 0.97],
  projectsCamera: [0.6, 0.66, 0.7, 0.76, 0.035],
} as const;

export const SKILL_BOARD = {
  fadeIn: [34, 18],
  clear: { desktop: 7, mobile: 10 },
  fadeOut: 4,
  liftNear: 1.8,
  liftFar: 0.6,
} as const;

export const TABLET_WIDTH = 1024;

export const TABLET_PORTRAIT_FRAMING = {
  weight: [
    [0.78, 0],
    [0.82, 1],
    [0.885, 1],
    [0.9, 0],
  ],
  center: [
    [0.76, 0],
    [0.78, 1],
  ],
  skills: [
    [0.46, 0],
    [0.49, 1],
    [0.585, 1],
    [0.6, 0],
  ],
  projects: [
    [0.6, 0],
    [0.64, 1],
    [0.74, 1],
    [0.76, 0],
  ],
  pull: 8,
  rise: 0.18,
  projectsRise: 0.1,
} as const satisfies {
  weight: readonly OffsetKey[];
  center: readonly OffsetKey[];
  skills: readonly OffsetKey[];
  projects: readonly OffsetKey[];
  pull: number;
  rise: number;
  projectsRise: number;
};

export const JOURNEY: JourneyConfig = {
  total: { desktop: 1500, mobile: 1000 },
  ranges: {
    hero: [0, 0.08],
    welcome: [0.08, 0.13],
    tunnel: [0.13, 0.19],
    about: [0.19, 0.31],
    experience: [0.31, 0.47],
    skills: [0.47, 0.6],
    projects: [0.6, 0.76],
    contact: [0.76, 0.9],
    ending: [0.9, 1],
  },
  cam: [
    [0, [0, 1.9, 6.5], [0, 3.6, -30]],
    [0.05, [0, 3, -1], [0, 5, -40]],
    [0.11, [0, 5.5, -55], [0, 3.5, -100]],
    [0.15, [0, 2.8, -97], [0, 2.6, -140]],
    [0.19, [0, 3, -129], [0, 1.6, -150]],
    [0.205, [0, 3.3, -138], [0, 2, -158]],
    [0.24, [0, 11, -137], [0, 0, -149]],
    [0.29, [11, 3.4, -149], [3.5, 2.2, -164]],
    [0.33, [0.6, 3.2, -176], [0, 1.6, -195]],
    [0.47, [2.6, 3.2, -292], [0, 1.4, -310]],
    [0.5, [2.4, 3.1, -308], [0.6, 4.6, -330]],
    [0.535, [2.1, 3.1, -332], [0.6, 4.6, -354]],
    [0.57, [1.8, 3, -356], [0.5, 4.4, -378]],
    [0.6, [1.6, 3.1, -384], [0, 10, -440]],
    [0.655, [10, 28, -416], [0, 42, -440]],
    [0.705, [5, 74, -412], [0, 79, -452]],
    [0.76, [0, 80.5, -427], [0, 78.6, -455]],
    [0.8, [0, 30, -470], [0, 4, -520]],
    [0.83, [0, 7.2, -496], [0, 4.6, -526]],
    [0.88, [0, 6.6, -502], [0, 4.4, -526]],
    [0.902, [0, 13.2, -520], [0, 10.5, -548]],
    [0.917, [0, 13.4, -536], [0, 9, -566]],
    [0.93, [0, 8.3, -544], [0, 8, -566]],
    [0.97, [0, 8.1, -565.6], [0, 7.5, -572]],
    [1, [0, 7.9, -567.4], [0, 7.3, -573]],
  ],
  offset: [
    [0, 0],
    [0.13, 0],
    [0.19, 0.15],
    [0.58, 0.12],
    [0.62, 0],
    [0.77, 0],
    [0.8, 0.15],
    [0.9, 0.15],
    [0.93, 0],
    [1, 0],
  ],
  moods: [
    [0, "#5a86c0", "#f3c697", "#dcc4aa", "#d9c4a2", "#ece4d7", "#ffd3a0", 2.2],
    [0.12, "#5583c2", "#efcfa8", "#d8c9b6", "#cfc0a6", "#ece6dc", "#ffdcb0", 2.3],
    [0.2, "#4c80c6", "#cfe0ee", "#c9d6e1", "#a29a8e", "#e4ded4", "#fff0da", 2.3],
    [0.46, "#5487c6", "#e3dccd", "#d3cfc5", "#a09b92", "#e4dccf", "#ffe3bc", 2.5],
    [0.62, "#3a66a3", "#f2b98a", "#e3bfa0", "#c7b6a3", "#eadacb", "#ffbb78", 2.7],
    [0.8, "#2f4c82", "#eab48f", "#aaa3a6", "#a4a2a6", "#e2dcdc", "#ffd3ad", 2.1],
    [0.935, "#0b1222", "#1d2942", "#141c2e", "#1a2030", "#2b3346", "#a8b8e2", 0.42],
    [1, "#0b1222", "#1d2942", "#141c2e", "#1a2030", "#2b3346", "#a8b8e2", 0.42],
  ],
};

export function isSceneId(value: string | undefined): value is SceneId {
  return value !== undefined && value in JOURNEY.ranges;
}
