import type { SceneId } from "./config";

export type JourneyPhase = "loading" | "intro" | "ready" | "started";

export interface JourneyState {
  phase: JourneyPhase;
  scene: SceneId | null;
  sound: boolean;
}

export interface JourneyControls {
  goTo(id: string): void;
  skipIntro(): void;
}

type Listener = () => void;

const INITIAL: JourneyState = { phase: "loading", scene: null, sound: false };

let state = INITIAL;
let progress = 0;
let controls: Partial<JourneyControls> = {};
const listeners = new Set<Listener>();

export const journeyStore = {
  getState: () => state,
  getServerState: () => INITIAL,
  getProgress: () => progress,
  setProgress(value: number) {
    progress = value;
  },
  update(next: Partial<JourneyState>) {
    const merged = { ...state, ...next };
    if (merged.phase === state.phase && merged.scene === state.scene && merged.sound === state.sound) return;
    state = merged;
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  controls: (): Partial<JourneyControls> => controls,
  setControls(next: Partial<JourneyControls>) {
    controls = { ...controls, ...next };
  },
  reset() {
    progress = 0;
    controls = {};
    journeyStore.update(INITIAL);
  },
};
