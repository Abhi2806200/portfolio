import type { SceneId } from "./config";

export interface JourneyState {
  started: boolean;
  scene: SceneId | null;
}

type Listener = () => void;

let state: JourneyState = { started: false, scene: null };
let progress = 0;
const listeners = new Set<Listener>();

export const journeyStore = {
  getState: () => state,
  getProgress: () => progress,
  setProgress(value: number) {
    progress = value;
  },
  update(next: Partial<JourneyState>) {
    const merged = { ...state, ...next };
    if (merged.started === state.started && merged.scene === state.scene) return;
    state = merged;
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  reset() {
    progress = 0;
    journeyStore.update({ started: false, scene: null });
  },
};
