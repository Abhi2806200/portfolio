import * as THREE from "three";
import { createAvatar } from "./actors/avatar";
import { attachCarModel } from "./actors/car";
import { createStreet } from "./actors/street";
import { disposeModel, loadCarModel, loadEnvironment, loadModel } from "./assets";
import { createAtmosphere } from "./atmosphere";
import { createAmbience } from "./audio";
import { createCameraPath, hurryEnding, keyframeValue, leadProgress } from "./camera";
import { buildAbout } from "./chapters/about";
import { buildContact } from "./chapters/contact";
import { buildEnding } from "./chapters/ending";
import { buildExperience } from "./chapters/experience";
import { buildHero, type HeroChapter } from "./chapters/hero";
import { buildLink } from "./chapters/link";
import { buildProjects } from "./chapters/projects";
import { buildSkills } from "./chapters/skills";
import { buildTunnel } from "./chapters/tunnel";
import type { Chapter, Frame, LinkTarget, PickableChapter } from "./chapters/types";
import { JOURNEY, MOBILE_BUDGET, MOBILE_WIDTH, TABLET_PORTRAIT_FRAMING, TABLET_WIDTH, type SceneId } from "./config";
import { all, byId } from "./dom";
import { paintLoaderBackground } from "./intro/background";
import { showLoaderHead } from "./intro/head";
import { sayHello, wait as pause } from "./intro/hello";
import { createKit } from "./kit";
import { smoothstep } from "./math";
import { addSeaReflection, createPost, type GodRays, type Post } from "./post";
import { readSceneData, readSceneFonts } from "./sceneData";
import { journeyStore } from "./store";
import { setupPage } from "./ui";

export interface Journey {
  dispose(): void;
}

type GroupId = "hero" | "tunnel" | "about" | "exp" | "skills" | "link" | "clouds" | "contact" | "end";

const VISIBLE: Record<GroupId, readonly [number, number]> = {
  hero: [-1, 0.2],
  tunnel: [0.05, 0.36],
  about: [0.06, 0.5],
  exp: [0.1, 0.63],
  skills: [0.2, 0.7],
  link: [0.2, 0.9],
  clouds: [0.5, 0.9],
  contact: [0.6, 1.01],
  end: [0.87, 1.01],
};
const GROUP_IDS = Object.keys(VISIBLE) as GroupId[];
const INTRO_PATH = [
  [-78, 40, 96],
  [-42, 22, 58],
  [-8, 9, 30],
  [0, 1.9, 6.5],
];
const INTRO_LOOK = [
  [10, 2, -90],
  [6, 4, -70],
  [2, 4, -45],
  [0, 3.6, -30],
];
const NARROW_WIDTH = 760;
const WARM_TIMEOUT = 8000;
const MAX_DRAWING_PIXELS = 4_400_000;
const IDLE_AFTER_MS = 1500;
const SCENE_RANGES = Object.entries(JOURNEY.ranges) as [SceneId, readonly [number, number]][];

function curve(points: number[][]) {
  return new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
}

function sceneAt(progress: number): SceneId | null {
  const found = SCENE_RANGES.find(([, [from, to]]) => progress >= from && progress <= to);
  return found ? found[0] : null;
}

function isMobileDevice() {
  const shortScreen = Math.min(window.screen.width, window.screen.height);
  return shortScreen < MOBILE_WIDTH || window.innerWidth < MOBILE_WIDTH;
}

function disposeScene(scene: THREE.Scene) {
  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();
  scene.traverse((object) => {
    if (object instanceof THREE.Light) object.shadow?.dispose();
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points || object instanceof THREE.Sprite)) {
      return;
    }
    object.geometry.dispose();
    if (object instanceof THREE.InstancedMesh) object.dispose();
    const list: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material];
    list.forEach((material) => materials.add(material));
  });
  materials.forEach((material) => {
    Object.values(material).forEach((value) => {
      if (value instanceof THREE.Texture) textures.add(value);
    });
    material.dispose();
  });
  textures.forEach((texture) => texture.dispose());
  if (scene.environment) scene.environment.dispose();
}

export function startJourney(): Journey {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const root = document.documentElement;
  const flat = root.classList.contains("flat");
  THREE.ColorManagement.enabled = false;
  const data = readSceneData();
  const fonts = readSceneFonts(root);
  const debug = /[?&]debug=1/.test(location.search);
  const mobile = isMobileDevice();
  void document.fonts.load(`400 100px ${fonts.script}`).catch(() => undefined);
  const page = setupPage({ flat, mobile, email: data.email });
  const ambience = createAmbience();
  journeyStore.setControls({ goTo: page.goTo });

  const cleanups: Array<() => void> = [() => page.dispose(), () => ambience.dispose()];
  const dispose = () => {
    cleanups.splice(0).reverse().forEach((cleanup) => {
      try {
        cleanup();
      } catch (error) {
        console.error(error);
      }
    });
    journeyStore.reset();
  };
  if (flat) {
    journeyStore.update({ phase: "started" });
    return { dispose };
  }

  const controller = new AbortController();
  const { signal } = controller;
  const timers = new Set<number>();
  const later = (callback: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      callback();
    }, ms);
    timers.add(id);
  };
  const wait = (ms: number) => new Promise<void>((resolve) => later(resolve, ms));
  let frameId = 0;
  let disposeHead: () => void = () => undefined;
  cleanups.push(() => {
    controller.abort();
    cancelAnimationFrame(frameId);
    timers.forEach((id) => window.clearTimeout(id));
    timers.clear();
    disposeHead();
  });
  const on = <K extends keyof WindowEventMap>(
    type: K,
    listener: (event: WindowEventMap[K]) => void,
    options: AddEventListenerOptions = {},
  ) => window.addEventListener(type, listener, { ...options, signal });

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const canvas = byId<HTMLCanvasElement>("gl");
  const pixelRatioFor = (w: number, h: number) => {
    const preferred = Math.min(window.devicePixelRatio, mobile ? 1 : 1.5);
    const budget = Math.sqrt(MAX_DRAWING_PIXELS / Math.max(1, w * h));
    return Math.min(preferred, Math.max(1, budget));
  };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(pixelRatioFor(window.innerWidth, window.innerHeight));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1600);

  const loaderEl = byId("loader");
  const counter = byId("cnt");
  const loaderCar = byId("ldAuto");
  const startPanel = byId("ldStart");
  const startButton = byId<HTMLButtonElement>("startBtn");
  const helloEl = byId("hello");
  const words = all("#wtxt .wd");
  const welcomeText = byId("wtxt");
  const cursor = byId("cur");
  const debugPanel = byId("dbg");
  const fade = byId("fade");
  const progressBar = { done: 0, total: 0, shown: 0 };
  const tick = () => {
    progressBar.done++;
  };
  cleanups.push(paintLoaderBackground(document.getElementById("ldBg") as HTMLCanvasElement | null));
  const headModel =
    mobile && !MOBILE_BUDGET.loaderHead ? Promise.resolve(null) : loadModel("head").catch(() => null);
  let headOwned = false;
  let headReleased = false;
  const releaseHead = (model: THREE.Group | null) => {
    if (!model || headOwned || headReleased) return;
    headReleased = true;
    disposeModel(model);
  };
  cleanups.push(() => {
    void headModel.then(releaseHead);
  });

  const kit = createKit(renderer, scene, fonts, mobile);
  const atmosphere = createAtmosphere(kit);
  const mood = atmosphere.mood;
  const cameraPath = createCameraPath();
  const groups = {} as Record<GroupId, THREE.Group>;
  GROUP_IDS.forEach((id) => {
    groups[id] = new THREE.Group();
    scene.add(groups[id]);
  });

  const avatar = createAvatar(kit);
  scene.add(avatar.group);
  const street = createStreet(kit);
  const ground = kit.materials.ground;
  const farGround = kit.plane(900, 300, ground, 0, -0.01, -245, scene);
  const reflectionHidden: THREE.Object3D[] = [farGround];
  kit.plane(900, 220, ground, 0, -0.01, -617, scene);

  const chapters: Chapter[] = [];
  let hero: HeroChapter | null = null;
  let projects: PickableChapter | null = null;
  let contact: PickableChapter | null = null;
  const steps: Array<() => void> = [
    () => {
      const heroChapter = buildHero(kit, groups.hero, data.role);
      hero = heroChapter;
      reflectionHidden.unshift(heroChapter.sea);
      chapters.push(heroChapter);
    },
    () => chapters.push(buildTunnel(kit, groups.tunnel)),
    () => buildAbout(kit, groups.about),
    () => chapters.push(buildExperience(kit, groups.exp, data.jobs, { items: all("#jobs li"), marker: byId("rcar") })),
    () => chapters.push(buildSkills(kit, groups.skills, data.groups, all("#groups li"))),
    () => chapters.push(buildLink(kit, groups.link)),
    () => {
      projects = buildProjects(kit, groups.clouds, data.projects, all(".plist>li"), tick);
      chapters.push(projects);
    },
    () => {
      contact = buildContact(kit, groups.contact, data.wall, data.wallLinks);
      chapters.push(contact);
    },
    () => chapters.push(buildEnding(kit, groups.end)),
  ];
  progressBar.total = steps.length + 4 + data.projects.length;

  let post: Post | null = null;
  if (!mobile) {
    try {
      post = createPost(renderer, scene, camera);
    } catch {
      post = null;
    }
  }
  if (post) {
    renderer.toneMapping = THREE.NoToneMapping;
    atmosphere.usePostProcessing();
    addSeaReflection(kit.materials.sea, post.reflectionUniforms);
  }

  const warming = new Set<Promise<unknown>>();
  cleanups.push(() => {
    const release = () => {
      post?.dispose();
      kit.dispose();
      disposeScene(scene);
      renderer.dispose();
    };
    if (warming.size === 0) release();
    else void Promise.allSettled([...warming]).then(release);
  });

  let disposed = false;
  cleanups.push(() => {
    disposed = true;
  });
  const useEnvironment = (material: THREE.Material) => {
    if (scene.environment && material instanceof THREE.MeshStandardMaterial && !material.envMap) {
      material.envMap = scene.environment;
      material.needsUpdate = true;
    }
  };
  const warm = (object: THREE.Object3D) => {
    const compile = () => renderer.compileAsync(object, camera, scene);
    const endVisible = groups.end.visible;
    const jobs = [true, false].map((visible) => {
      groups.end.visible = visible;
      return post ? post.warm(compile) : compile();
    });
    groups.end.visible = endVisible;
    const limit = new Promise<void>((resolve) => window.setTimeout(resolve, WARM_TIMEOUT));
    const job: Promise<unknown> = Promise.race([Promise.all(jobs), limit]).catch(() => undefined);
    warming.add(job);
    void job.then(() => warming.delete(job));
    return job;
  };
  const loadEnv = async () => {
    const environment = await loadEnvironment(renderer, signal).catch(() => null);
    if (environment && disposed) environment.dispose();
    else if (environment) scene.environment = environment;
    tick();
  };
  const loadCar = async () => {
    const model = await loadCarModel().catch(() => null);
    if (model && disposed) disposeModel(model);
    else if (model) attachCarModel(street.car, model);
    tick();
  };
  const loadAvatar = async () => {
    const model = await loadModel("avatar").catch(() => null);
    if (!model) return;
    if (disposed) {
      disposeModel(model);
      return;
    }
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      useEnvironment(object.material as THREE.Material);
      if (mobile && !MOBILE_BUDGET.avatarShadow) object.castShadow = false;
    });
    await warm(model);
    if (disposed) {
      disposeModel(model);
      return;
    }
    avatar.setModel(model);
  };

  let width = window.innerWidth;
  let height = window.innerHeight;
  let narrow = width < NARROW_WIDTH;
  let tabletPortrait = false;
  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    narrow = width < NARROW_WIDTH;
    tabletPortrait = !narrow && width < TABLET_WIDTH && height > width;
    renderer.setPixelRatio(pixelRatioFor(width, height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = narrow ? 58 : 45;
    camera.updateProjectionMatrix();
    if (hero) hero.title.scale.setScalar(Math.min(1, camera.aspect * 1.15 + 0.08));
    post?.setSize(width, height);
  };
  on("resize", resize);
  resize();

  let built = false;
  const runBuild = async () => {
    for (const step of steps) {
      await wait(30);
      if (disposed) return;
      try {
        step();
      } catch (error) {
        console.error(error);
      }
      tick();
    }
    await Promise.all([loadEnv(), loadCar()]);
    if (disposed) return;
    void loadAvatar();
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh) || !(object.material instanceof THREE.MeshStandardMaterial)) return;
      useEnvironment(object.material);
      if (!object.material.userData.ownEnvIntensity) object.material.envMapIntensity = object.material === kit.materials.sea ? 0.8 : 0.16;
    });
    resize();
    await warm(scene);
    if (disposed) return;
    built = true;
  };
  const fontsReady = Promise.all(
    [`300 100px ${fonts.display}`, `200 100px ${fonts.display}`, `500 40px ${fonts.body}`, `600 40px ${fonts.body}`].map((font) =>
      document.fonts.load(font).catch(() => undefined),
    ),
  ).then(() => {
    tick();
    tick();
  });
  void fontsReady.then(runBuild);

  let started = false;
  let introStart = 0;
  const introPath = curve(INTRO_PATH);
  const introLook = curve(INTRO_LOOK);
  const showHead = async () => {
    const model = await headModel;
    const canvasEl = document.getElementById("headCv") as HTMLCanvasElement | null;
    if (!model || started || disposed || !canvasEl) {
      releaseHead(model);
      return;
    }
    headOwned = true;
    disposeHead = showLoaderHead(model, {
      canvas: canvasEl,
      loader: loaderEl,
      hello: helloEl,
      helloHint: document.getElementById("hl"),
      shadow: document.querySelector<HTMLElement>(".ld-shadow"),
      reducedMotion,
      isStarted: () => started,
    });
  };
  const introAbort = new AbortController();
  cleanups.push(() => introAbort.abort());
  let introDone = false;
  const finishIntro = () => {
    if (introDone || disposed) return;
    introDone = true;
    loaderEl.classList.add("sunset");
    void showHead();
    startPanel.classList.add("on");
    startButton.focus();
    journeyStore.update({ phase: "ready" });
  };
  const skipIntro = () => {
    if (introDone || journeyStore.getState().phase !== "intro") return;
    introAbort.abort();
    helloEl.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    helloEl.textContent = "";
    helloEl.style.opacity = "0";
    loaderEl.classList.add("cine");
    introStart = performance.now() / 1000 - 7;
    finishIntro();
  };
  journeyStore.setControls({ skipIntro });
  const playIntro = async () => {
    journeyStore.update({ phase: "intro" });
    await sayHello({ element: helloEl, words: data.hellos, scriptFont: fonts.script, reducedMotion, signal: introAbort.signal });
    introStart = performance.now() / 1000;
    loaderEl.classList.add("cine");
    await pause(reducedMotion ? 600 : 6200, introAbort.signal);
    finishIntro();
  };

  const start = () => {
    started = true;
    journeyStore.update({ phase: "started" });
    root.classList.remove("locked");
    loaderEl.classList.add("gone");
    ambience.setSound(true);
    window.scrollTo(0, 0);
    later(() => (loaderEl.style.display = "none"), 1100);
  };
  startButton.addEventListener("click", start, { signal });

  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let cursorX = -200;
  let cursorY = -200;
  let cursorShownX = -200;
  let cursorShownY = -200;
  let lastInput = performance.now();
  const markInput = () => {
    lastInput = performance.now();
  };
  on(
    "pointermove",
    (event) => {
      pointerX = (event.clientX / width) * 2 - 1;
      pointerY = (event.clientY / height) * 2 - 1;
      cursorX = event.clientX;
      cursorY = event.clientY;
      lastInput = performance.now();
    },
    { passive: true },
  );
  (["scroll", "wheel", "keydown", "pointerdown", "touchmove", "resize"] as const).forEach((type) =>
    on(type, markInput, { passive: true }),
  );

  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hoverTarget: LinkTarget | null = null;
  const openUrl = (url: string) => {
    const link = document.createElement("a");
    link.href = url;
    if (/^https?:/.test(url)) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    document.body.appendChild(link);
    link.click();
    link.remove();
  };
  canvas.addEventListener(
    "click",
    (event) => {
      pointerX = (event.clientX / width) * 2 - 1;
      pointerY = (event.clientY / height) * 2 - 1;
      pick();
      if (hoverTarget) openUrl(hoverTarget.url);
    },
    { signal },
  );

  let progress = 0;
  let canvasCursor = "";
  let canvasPointerEvents = "";
  const setCanvasCursor = (value: string) => {
    if (value === canvasCursor) return;
    canvasCursor = value;
    canvas.style.cursor = value;
  };
  const pick = () => {
    if (!projects || !contact) return;
    if (groups.clouds.visible || groups.contact.visible) {
      pointer.set(pointerX, -pointerY);
      ray.setFromCamera(pointer, camera);
      hoverTarget = projects.pick(ray, progress);
      if (hoverTarget) contact.clearHover();
      else hoverTarget = contact.pick(ray, progress);
      setCanvasCursor(hoverTarget ? "pointer" : "");
      if (canvasPointerEvents !== "auto") {
        canvasPointerEvents = "auto";
        canvas.style.pointerEvents = "auto";
      }
      return;
    }
    projects.clearHover();
    contact.clearHover();
    if (hoverTarget) {
      hoverTarget = null;
      setCanvasCursor("");
    }
  };

  let orbit: { on: boolean; theta: number; phi: number; radius: number } | null = null;
  if (debug) {
    Object.assign(window, { __dbg: { scene, camera, groups, renderer, avatar, street, dispose } });
    cleanups.push(() => {
      Reflect.deleteProperty(window, "__dbg");
    });
    debugPanel.style.display = "block";
    orbit = { on: false, theta: 0, phi: 0.4, radius: 30 };
    const view = orbit;
    let drag: { x: number; y: number } | null = null;
    on("keydown", (event) => {
      if (event.key === "o") view.on = !view.on;
    });
    canvas.addEventListener(
      "pointerdown",
      (event) => {
        if (view.on) drag = { x: event.clientX, y: event.clientY };
      },
      { signal },
    );
    on("pointerup", () => (drag = null));
    on("pointermove", (event) => {
      if (!drag) return;
      view.theta -= (event.clientX - drag.x) * 0.006;
      view.phi = Math.max(-0.2, Math.min(1.4, view.phi + (event.clientY - drag.y) * 0.004));
      drag = { x: event.clientX, y: event.clientY };
    });
    on(
      "wheel",
      (event) => {
        if (view.on) view.radius = Math.max(4, view.radius + event.deltaY * 0.03);
      },
      { passive: true },
    );
  }

  const target = new THREE.Vector3();
  const look = new THREE.Vector3();
  const temp = new THREE.Vector3();
  const facing = new THREE.Vector3();
  const rays: GodRays = { x: 0.5, y: 0.5, k: 0 };
  const frame: Frame = {
    time: 0,
    delta: 0,
    progress: 0,
    scroll: 0,
    camera,
    cameraTarget: target,
    pointer: { x: 0, y: 0 },
    hover: false,
    reducedMotion,
    horizon: mood.horizon,
    ground: mood.ground,
    postProcessing: !!post,
  };
  let last = performance.now();
  let lastTick = last;
  let skipNext = false;
  let settled = false;
  let shownScene: SceneId | null = null;
  let welcomeX = "";
  let welcomeY = "";
  let wordsOn = -1;
  let cursorOpacity = "";
  let looping = false;
  let loaderDone = false;
  let shadowStage = 0;

  const updateLoader = () => {
    const goal = Math.round((progressBar.done / progressBar.total) * 100);
    progressBar.shown += Math.max(0.6, (goal - progressBar.shown) * 0.12) * (goal > progressBar.shown ? 1 : 0);
    progressBar.shown = Math.min(goal, progressBar.shown);
    counter.textContent = String(Math.floor(progressBar.shown)).padStart(3, "0");
    root.style.setProperty("--lp", `${progressBar.shown}%`);
    if (progressBar.shown < 100 || !built) return;
    loaderDone = true;
    const rect = loaderCar.getBoundingClientRect();
    loaderCar.style.setProperty("--x", `${rect.left + 180}px`);
    loaderCar.classList.add("off");
    document.getElementById("count")?.classList.add("gone");
    playIntro().catch(() => undefined);
  };

  const placeCamera = (time: number) => {
    if (orbit?.on) {
      camera.position.set(
        look.x + Math.sin(orbit.theta) * Math.cos(orbit.phi) * orbit.radius,
        look.y + Math.sin(orbit.phi) * orbit.radius,
        look.z + Math.cos(orbit.theta) * Math.cos(orbit.phi) * orbit.radius,
      );
      camera.lookAt(look);
    } else if (!started && introStart > 0) {
      let u = Math.min(1, Math.max(0, (time - introStart) / (reducedMotion ? 0.01 : 7)));
      u = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      introPath.getPointAt(u, camera.position);
      introLook.getPointAt(u, temp);
      camera.lookAt(temp);
    } else {
      camera.position.copy(target);
      if (fine && !narrow) {
        temp.set(smoothX * 0.55, -smoothY * 0.3, 0).applyQuaternion(camera.quaternion);
        camera.position.add(temp);
      }
      camera.lookAt(look);
    }
    if (narrow) {
      const shift = height * 0.14 * smoothstep(0.15, 0.2, progress) * (1 - smoothstep(0.9, 0.93, progress));
      camera.setViewOffset(width, height, 0, shift, width, height);
    } else if (tabletPortrait) {
      const skills = keyframeValue(TABLET_PORTRAIT_FRAMING.skills, progress);
      const projects = keyframeValue(TABLET_PORTRAIT_FRAMING.projects, progress);
      const center = Math.max(keyframeValue(TABLET_PORTRAIT_FRAMING.center, progress), skills, projects);
      const side = keyframeValue(JOURNEY.offset, progress) * (1 - center);
      const rise =
        TABLET_PORTRAIT_FRAMING.rise * Math.max(keyframeValue(TABLET_PORTRAIT_FRAMING.weight, progress), skills) +
        TABLET_PORTRAIT_FRAMING.projectsRise * projects;
      camera.setViewOffset(width, height, -width * side, height * rise, width, height);
    } else {
      camera.setViewOffset(width, height, -width * keyframeValue(JOURNEY.offset, progress), 0, width, height);
    }
  };

  const render = (time: number, delta: number) => {
    if (!post) {
      renderer.render(scene, camera);
      return;
    }
    temp.copy(atmosphere.sunDirection).normalize();
    const toward = camera.getWorldDirection(facing).dot(temp);
    temp.multiplyScalar(400).add(camera.position).project(camera);
    const gx = (temp.x + 1) / 2;
    const gy = (temp.y + 1) / 2;
    const edge = 1 - smoothstep(0.35, 0.75, Math.max(Math.abs(gx - 0.5), Math.abs(gy - 0.5)));
    rays.x = gx;
    rays.y = gy;
    rays.k = smoothstep(0.15, 0.55, toward) * edge * (1 - smoothstep(0.86, 0.9, progress)) * (progress < 0.32 ? 0.9 : 0.55);
    post.render(time, delta, reflectionHidden, smoothstep(0.17, 0.12, progress), rays);
  };

  const isIdle = (now: number) =>
    !mobile &&
    started &&
    settled &&
    !looping &&
    !hoverTarget &&
    !orbit?.on &&
    now - lastInput > IDLE_AFTER_MS &&
    Math.abs(pointerX - smoothX) < 1e-3 &&
    Math.abs(pointerY - smoothY) < 1e-3;

  const loop = (now: number) => {
    frameId = requestAnimationFrame(loop);
    const tickDelta = Math.min(0.05, (now - lastTick) / 1000);
    lastTick = now;
    if (built && isIdle(now)) {
      skipNext = !skipNext;
      if (skipNext) return;
    } else {
      skipNext = false;
    }
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = now / 1000;
    if (!loaderDone) updateLoader();
    if (!built) return;

    const max = Math.max(1, root.scrollHeight - window.innerHeight);
    const scroll = Math.min(1, Math.max(0, window.scrollY / max));
    progress += (scroll - progress) * (1 - Math.exp(-delta * 5.5));
    if (Math.abs(scroll - progress) < 1e-5) progress = scroll;
    settled = progress === scroll;
    GROUP_IDS.forEach((id) => {
      const [from, to] = VISIBLE[id];
      groups[id].visible = progress >= from && progress <= to;
    });
    atmosphere.applyMood(progress);
    const cameraProgress = narrow
      ? leadProgress(hurryEnding(progress, MOBILE_BUDGET.endingCamera), MOBILE_BUDGET.projectsCamera)
      : tabletPortrait
        ? leadProgress(hurryEnding(progress, MOBILE_BUDGET.endingCamera), MOBILE_BUDGET.projectsCamera)
        : progress;
    cameraPath.sample(cameraProgress, target, look);
    if (tabletPortrait) {
      const pull = TABLET_PORTRAIT_FRAMING.pull * keyframeValue(TABLET_PORTRAIT_FRAMING.weight, progress);
      if (pull > 0) target.addScaledVector(temp.subVectors(target, look).normalize(), pull);
    }
    const ease = 1 - Math.exp(-delta * 3);
    smoothX += (pointerX - smoothX) * ease;
    smoothY += (pointerY - smoothY) * ease;
    placeCamera(time);
    atmosphere.follow(camera, look, progress);

    frame.time = time;
    frame.delta = delta;
    frame.progress = progress;
    frame.scroll = scroll;
    frame.hover = fine && !narrow;
    frame.pointer.x = pointerX;
    frame.pointer.y = pointerY;
    pick();
    chapters.forEach((chapter) => chapter.update(frame));
    avatar.update(time, progress);
    street.update(frame);

    const px = `${(-smoothX * 16).toFixed(1)}px`;
    const py = `${(-smoothY * 10).toFixed(1)}px`;
    if (px !== welcomeX) {
      welcomeX = px;
      welcomeText.style.setProperty("--px", px);
    }
    if (py !== welcomeY) {
      welcomeY = py;
      welcomeText.style.setProperty("--py", py);
    }
    page.setActiveProgress(progress);
    let shownWords = 0;
    if (progress < 0.135) {
      const reveal = smoothstep(0.08, 0.125, progress);
      while (shownWords < words.length && reveal > (shownWords / words.length) * 0.85 + 0.04) shownWords++;
    }
    if (shownWords !== wordsOn) {
      wordsOn = shownWords;
      words.forEach((word, i) => word.classList.toggle("on", i < shownWords));
    }
    if (fine) {
      const opacity = started && progress < 0.06 ? "1" : "0";
      if (opacity !== cursorOpacity) {
        cursorOpacity = opacity;
        cursor.style.opacity = opacity;
      }
      const stepX = (cursorX - cursorShownX) * 0.18;
      const stepY = (cursorY - cursorShownY) * 0.18;
      if (Math.abs(stepX) + Math.abs(stepY) > 0.01) {
        cursorShownX += stepX;
        cursorShownY += stepY;
        cursor.style.transform = `translate(${cursorShownX + 18}px,${cursorShownY + 18}px)`;
      }
    }

    ambience.update(time, progress);
    renderer.toneMappingExposure = (post ? 0.92 : 1.05) + smoothstep(0.93, 0.99, progress) * 0.25;
    journeyStore.setProgress(progress);
    const currentScene = sceneAt(progress);
    if (currentScene !== shownScene) {
      shownScene = currentScene;
      journeyStore.update({ scene: currentScene });
    }

    if (progress > 0.996 && !looping && started) {
      looping = true;
      fade.classList.add("on");
      later(() => {
        root.style.scrollBehavior = "auto";
        window.scrollTo(0, 0);
        progress = 0;
        later(() => {
          fade.classList.remove("on");
          looping = false;
        }, 500);
      }, 1000);
    }
    if (debug) {
      debugPanel.textContent = `progress ${progress.toFixed(4)}\nscroll   ${scroll.toFixed(4)}\nscene    ${sceneAt(progress) ?? "-"}\norbit    ${orbit?.on ? "on (o)" : "off (o)"}`;
    }
    atmosphere.setTime(reducedMotion ? 0 : time);
    const stage = !mobile
      ? 0
      : cameraProgress > MOBILE_BUDGET.recaptureShadowsAt
        ? 2
        : cameraProgress > MOBILE_BUDGET.freezeShadowsAfter
          ? 1
          : 0;
    if (stage !== shadowStage) {
      shadowStage = stage;
      renderer.shadowMap.autoUpdate = stage === 0;
      renderer.shadowMap.needsUpdate = true;
    }
    render(time, tickDelta);
  };
  frameId = requestAnimationFrame(loop);

  return { dispose };
}
