import { randomBetween, smoothstep } from "./math";
import { journeyStore } from "./store";

type Channel = "ocean" | "city" | "wind" | "tunnel";

interface Graph {
  context: AudioContext;
  master: GainNode;
  channels: Record<Channel, GainNode>;
  sources: AudioScheduledSourceNode[];
}

export interface Ambience {
  isOn(): boolean;
  setSound(on: boolean): void;
  update(time: number, progress: number): void;
  dispose(): void;
}

type WindowWithWebkitAudio = Window & { webkitAudioContext?: typeof AudioContext };

function createGraph(): Graph | null {
  const AudioContextClass = window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext;
  if (!AudioContextClass) return null;
  const context = new AudioContextClass();
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  const sources: AudioScheduledSourceNode[] = [];

  const length = context.sampleRate * 4;
  const noise = context.createBuffer(1, length, context.sampleRate);
  const data = noise.getChannelData(0);
  let brown = 0;
  for (let i = 0; i < length; i++) {
    brown = 0.985 * brown + 0.015 * (Math.random() * 2 - 1);
    data[i] = brown * 3.2;
  }

  const gain = (value: number, destination: AudioNode) => {
    const node = context.createGain();
    node.gain.value = value;
    node.connect(destination);
    return node;
  };
  const channels: Record<Channel, GainNode> = {
    ocean: gain(1, master),
    city: gain(0, master),
    wind: gain(0, master),
    tunnel: gain(0, master),
  };

  const loopNoise = (rate: number) => {
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    source.playbackRate.value = rate;
    source.start();
    sources.push(source);
    return source;
  };
  const oscillator = (frequency: number, type: OscillatorType = "sine") => {
    const node = context.createOscillator();
    node.type = type;
    node.frequency.value = frequency;
    node.start();
    sources.push(node);
    return node;
  };
  const filter = (type: BiquadFilterType, frequency: number, q = 1) => {
    const node = context.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    return node;
  };

  const waves = loopNoise(1);
  const waveFilter = filter("lowpass", 520);
  const swell = context.createGain();
  swell.gain.value = 0.5;
  const swellDepth = context.createGain();
  swellDepth.gain.value = 0.32;
  oscillator(0.11).connect(swellDepth);
  swellDepth.connect(swell.gain);
  waves.connect(waveFilter);
  waveFilter.connect(swell);
  swell.connect(channels.ocean);

  const band = (type: BiquadFilterType, frequency: number, q: number, level: number) => {
    const source = loopNoise(0.8 + Math.random() * 0.4);
    const shape = filter(type, frequency, q);
    const output = context.createGain();
    output.gain.value = level;
    source.connect(shape);
    shape.connect(output);
    return output;
  };

  band("lowpass", 170, 0.7, 0.9).connect(channels.city);

  const wind = band("bandpass", 900, 0.6, 0.35);
  wind.connect(channels.wind);
  const gust = context.createGain();
  gust.gain.value = 0.2;
  oscillator(0.07).connect(gust);
  gust.connect(wind.gain);

  const tunnel = band("bandpass", 320, 1.2, 0.7);
  const echo = context.createDelay(1);
  echo.delayTime.value = 0.23;
  const feedback = context.createGain();
  feedback.gain.value = 0.45;
  tunnel.connect(channels.tunnel);
  tunnel.connect(echo);
  echo.connect(feedback);
  feedback.connect(echo);
  echo.connect(channels.tunnel);

  const pad = context.createGain();
  pad.gain.value = 0.05;
  const padFilter = filter("lowpass", 900);
  pad.connect(padFilter);
  padFilter.connect(master);
  [146.83, 220, 277.18, 329.63].forEach((frequency, i) => {
    const tone = oscillator(frequency, i % 2 ? "sine" : "triangle");
    tone.detune.value = (i - 1.5) * 4;
    const level = context.createGain();
    level.gain.value = 0.22 / (i + 1);
    tone.connect(level);
    level.connect(pad);
  });

  return { context, master, channels, sources };
}

function chirp({ context, master }: Graph) {
  const now = context.currentTime;
  const notes = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < notes; i++) {
    const tone = context.createOscillator();
    const level = context.createGain();
    tone.type = "sine";
    const start = now + i * 0.11;
    tone.frequency.setValueAtTime(2600 + Math.random() * 600, start);
    tone.frequency.exponentialRampToValueAtTime(4200 + Math.random() * 800, start + 0.07);
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(0.025, start + 0.015);
    level.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
    tone.connect(level);
    level.connect(master);
    tone.start(start);
    tone.stop(start + 0.1);
  }
}

function hasUserActivation() {
  return navigator.userActivation?.isActive ?? true;
}

const GESTURES = ["pointerdown", "pointerup", "keydown", "touchend"] as const;

export function createAmbience(): Ambience {
  let graph: Graph | null = null;
  let on = false;
  let waiting = false;
  let lastUpdate = 0;
  let nextChirp = 3;
  const gestures = new AbortController();

  const wake = () => {
    if (!on) return;
    if (!hasUserActivation()) {
      waiting = true;
      return;
    }
    waiting = false;
    if (!graph) {
      try {
        graph = createGraph();
      } catch {
        graph = null;
      }
    }
    if (!graph) return;
    const { context } = graph;
    if (context.state === "suspended") {
      context
        .resume()
        .then(() => {
          if (context.state !== "running") waiting = true;
        })
        .catch(() => {
          waiting = true;
        });
    }
    graph.master.gain.setTargetAtTime(0.6, context.currentTime, 0.4);
  };
  const onGesture = () => {
    if (on && (waiting || graph?.context.state === "suspended")) wake();
  };
  GESTURES.forEach((type) => window.addEventListener(type, onGesture, { capture: true, passive: true, signal: gestures.signal }));

  const apply = (value: boolean) => {
    on = value;
    if (on) {
      wake();
      return;
    }
    waiting = false;
    if (graph) graph.master.gain.setTargetAtTime(0, graph.context.currentTime, 0.4);
  };
  const setSound = (value: boolean) => journeyStore.update({ sound: value });
  const unsubscribe = journeyStore.subscribe(() => {
    const next = journeyStore.getState().sound;
    if (next !== on) apply(next);
  });
  apply(journeyStore.getState().sound);

  const update = (time: number, progress: number) => {
    if (!graph || !on || time - lastUpdate <= 0.25) return;
    lastUpdate = time;
    const now = graph.context.currentTime;
    const { ocean, tunnel, city, wind } = graph.channels;
    const p = progress;
    ocean.gain.setTargetAtTime(1 - smoothstep(0.1, 0.18, p), now, 0.5);
    tunnel.gain.setTargetAtTime(smoothstep(0.07, 0.1, p) * (1 - smoothstep(0.19, 0.23, p)), now, 0.5);
    city.gain.setTargetAtTime(smoothstep(0.18, 0.26, p) * (1 - smoothstep(0.58, 0.64, p)) * 0.9, now, 0.6);
    wind.gain.setTargetAtTime(smoothstep(0.6, 0.66, p) * (1 - smoothstep(0.86, 0.9, p)), now, 0.6);
    if ((p < 0.14 || (p > 0.2 && p < 0.32)) && time > nextChirp) {
      nextChirp = time + randomBetween(3, 7);
      chirp(graph);
    }
  };

  const dispose = () => {
    gestures.abort();
    unsubscribe();
    journeyStore.update({ sound: false });
    on = false;
    if (!graph) return;
    graph.sources.forEach((source) => {
      try {
        source.stop();
      } catch {
        return;
      }
    });
    void graph.context.close();
    graph = null;
  };

  return { isOn: () => on, setSound, update, dispose };
}
