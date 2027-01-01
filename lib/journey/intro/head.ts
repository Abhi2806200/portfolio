import * as THREE from "three";
import { parsePackedModel } from "../assets";
import { LIGHT_SCALE } from "../config";

interface HeadOptions {
  canvas: HTMLCanvasElement;
  loader: HTMLElement;
  hello: HTMLElement;
  helloHint: HTMLElement | null;
  shadow: HTMLElement | null;
  reducedMotion: boolean;
  isStarted(): boolean;
}

interface Eye {
  mesh: THREE.Object3D;
  height: number;
}

function floatNotes(canvas: HTMLCanvasElement, loader: HTMLElement) {
  const rect = canvas.getBoundingClientRect();
  for (let i = 0; i < 5; i++) {
    const note = document.createElement("span");
    note.className = "note";
    note.textContent = i % 2 ? "\u266B" : "\u266A";
    const side = i % 2 ? 1 : -1;
    note.style.left = `${rect.left + rect.width / 2 + side * rect.width * 0.3 - 15}px`;
    note.style.top = `${rect.top + rect.height * 0.45}px`;
    loader.appendChild(note);
    const dx = side * (40 + Math.random() * 70);
    const dy = -(120 + Math.random() * 120);
    note
      .animate(
        [
          { transform: "translate(0,0) scale(.6) rotate(0deg)", opacity: 0 },
          { transform: `translate(${dx * 0.2}px,${dy * 0.2}px) scale(1.15) rotate(${side * 6}deg)`, opacity: 1, offset: 0.15 },
          { transform: `translate(${dx * 0.65}px,${dy * 0.65}px) scale(1.25) rotate(${side * 16}deg)`, opacity: 1, offset: 0.65 },
          { transform: `translate(${dx}px,${dy}px) scale(1.3) rotate(${side * 25}deg)`, opacity: 0 },
        ],
        { duration: 1500 + i * 120, delay: i * 90, easing: "cubic-bezier(.23,1,.32,1)", fill: "forwards" },
      )
      .finished.then(() => note.remove())
      .catch(() => note.remove());
  }
}

export function showLoaderHead(buffer: ArrayBuffer, options: HeadOptions): () => void {
  const { canvas, loader, reducedMotion: reduced, isStarted } = options;
  let model: THREE.Group;
  let renderer: THREE.WebGLRenderer;
  try {
    model = parsePackedModel(buffer);
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return () => undefined;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 20);
  camera.position.set(0, 0, 2.85);
  scene.add(new THREE.HemisphereLight(0xc4d4ff, 0x5a4636, 0.8 * LIGHT_SCALE));
  const light = (color: number, intensity: number, x: number, y: number, z: number) => {
    const directional = new THREE.DirectionalLight(color, intensity * LIGHT_SCALE);
    directional.position.set(x, y, z);
    scene.add(directional);
  };
  light(0xffd2a8, 1.7, 1.2, 1.2, 2.6);
  light(0xb8c8ff, 0.4, -2, 0.4, 2);
  light(0xffb070, 1.6, -1.6, 1.2, -2.2);

  const pivot = new THREE.Group();
  model.position.set(0, -0.52, -0.1);
  pivot.add(model);
  scene.add(pivot);
  const eyes: Eye[] = [];
  const glints: THREE.Object3D[] = [];
  model.traverse((object) => {
    const child = object.children[0];
    if (/^Eye_[LR]$/.test(object.name) && child) eyes.push({ mesh: child, height: child.scale.y });
    if (/^Glint/.test(object.name)) glints.push(object);
  });

  let eyeX = 0;
  let eyeY = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let bounceAt = -9e9;
  let nextBlink = performance.now() + 2500;
  let pointerX = 0;
  let pointerY = 0;
  let lastMove = -9e9;
  let turnY = 0;
  let turnX = 0;
  let frameId = 0;
  let cleanupTimer = 0;
  let disposed = false;

  const onClick = () => {
    if (isStarted()) return;
    bounceAt = performance.now();
    if (!reduced) floatNotes(canvas, loader);
  };
  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const onMove = (event: PointerEvent | TouchEvent) => {
    const point = "touches" in event ? event.touches[0] : event;
    if (!point) return;
    pointerX = (point.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (point.clientY / window.innerHeight - 0.5) * 2;
    lastMove = performance.now();
  };
  canvas.addEventListener("click", onClick);
  window.addEventListener("resize", fit);
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("touchmove", onMove, { passive: true });
  fit();

  options.hello.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: "ease-out", fill: "forwards" });
  options.helloHint?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" });
  canvas.classList.add("on");
  options.shadow?.classList.add("on");

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frameId);
    window.clearTimeout(cleanupTimer);
    canvas.removeEventListener("click", onClick);
    window.removeEventListener("resize", fit);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("touchmove", onMove);
    model.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        (object.material as THREE.Material).dispose();
      }
    });
    renderer.dispose();
    canvas.remove();
  };

  const render = (time: number) => {
    if (disposed) return;
    const idle = performance.now() - lastMove > 2500;
    const goalY = idle ? (reduced ? 0 : Math.sin(time * 0.0006) * 0.45) : pointerX * 1.05;
    const goalX = idle ? (reduced ? 0 : Math.sin(time * 0.0009) * 0.08) : pointerY * 0.5;
    const follow = reduced ? 1 : 0.07;
    turnY += (goalY - turnY) * follow;
    turnX += (goalX - turnX) * follow;

    const now = performance.now();
    const bounce = (now - bounceAt) / 700;
    let lift = 0;
    let nod = 0;
    let scale = 1;
    if (bounce >= 0 && bounce < 1 && !reduced) {
      lift = Math.sin(bounce * Math.PI) * 0.14 * (1 - bounce * 0.4);
      nod = Math.sin(bounce * Math.PI * 3) * 0.16 * (1 - bounce);
      scale = 1 + Math.sin(bounce * Math.PI) * 0.04;
    }
    pivot.rotation.set(turnX + nod, turnY, 0);
    pivot.position.y = (reduced ? 0 : Math.sin(time * 0.0012) * 0.03) + lift;
    pivot.scale.setScalar(scale);

    const lookX = idle ? Math.sin(time * 0.0006) * 0.6 : pointerX;
    const lookY = idle ? 0 : pointerY;
    const eyeFollow = reduced ? 1 : 0.18;
    eyeX += (Math.max(-1, Math.min(1, lookX)) * 0.42 - eyeX) * eyeFollow;
    eyeY += (Math.max(-1, Math.min(1, lookY)) * 0.3 - eyeY) * eyeFollow;

    let blink = 1;
    if (!reduced && now > nextBlink) {
      const k = (now - nextBlink) / 150;
      if (k >= 1) nextBlink = now + 2600 + Math.random() * 2600;
      else blink = 1 - Math.sin(k * Math.PI) * 0.9;
    }
    eyes.forEach((eye) => {
      eye.mesh.rotation.set(eyeY, eyeX, 0);
      eye.mesh.scale.y = eye.height * blink;
    });
    glints.forEach((glint) => (glint.visible = blink > 0.6));

    if (!reduced) {
      parallaxX += (-pointerX - parallaxX) * 0.06;
      parallaxY += (-pointerY - parallaxY) * 0.06;
      loader.style.setProperty("--sx", `${(parallaxX * 26).toFixed(1)}px`);
      loader.style.setProperty("--sy", `${(parallaxY * 16).toFixed(1)}px`);
      loader.style.setProperty("--kx", `${(parallaxX * 12).toFixed(1)}px`);
    }
    renderer.render(scene, camera);

    if (isStarted()) {
      cleanupTimer = window.setTimeout(dispose, 1200);
      return;
    }
    frameId = requestAnimationFrame(render);
  };
  frameId = requestAnimationFrame(render);
  return dispose;
}
