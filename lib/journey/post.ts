import * as THREE from "three";
import {
  BLUR_FRAGMENT,
  BRIGHT_FRAGMENT,
  COMPOSITE_FRAGMENT,
  FULLSCREEN_VERTEX,
  GOD_RAYS_FRAGMENT,
  SEA_FRAGMENT_BODY,
  SEA_FRAGMENT_HEAD,
  SEA_VERTEX_BODY,
  SEA_VERTEX_HEAD,
} from "./shaders";

export interface GodRays {
  x: number;
  y: number;
  k: number;
}

export interface ReflectionUniforms {
  [name: string]: THREE.IUniform;
  tRefl: THREE.IUniform<THREE.Texture>;
  texM: THREE.IUniform<THREE.Matrix4>;
  rs: THREE.IUniform<number>;
  wt: THREE.IUniform<number>;
}

export interface Post {
  reflectionUniforms: ReflectionUniforms;
  setSize(width: number, height: number): void;
  warm(compile: () => Promise<unknown>): Promise<unknown>;
  render(time: number, delta: number, hidden: THREE.Object3D[], reflection: number, rays: GodRays | null): void;
  dispose(): void;
}

const WATER_LEVEL = -0.6;

export function createPost(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera): Post {
  const targets: THREE.WebGLRenderTarget[] = [];
  const target = (multisample = false, depth = false) => {
    const created = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: depth,
      samples: multisample ? 4 : 0,
    });
    targets.push(created);
    return created;
  };

  const main = target(true, true);
  const reflection = target(false, true);
  const bright = target();
  const rays = target();
  const softA = target();
  const softB = target();
  const levels = [0, 1, 2, 3, 4].map(() => [target(), target()] as const);

  const quadScene = new THREE.Scene();
  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeometry = new THREE.PlaneGeometry(2, 2);
  const quad = new THREE.Mesh(quadGeometry);
  quad.frustumCulled = false;
  quadScene.add(quad);

  const materials: THREE.ShaderMaterial[] = [];
  const shader = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => {
    const material = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERTEX,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });
    materials.push(material);
    return material;
  };

  const brightPass = shader(BRIGHT_FRAGMENT, { t: { value: null }, th: { value: 1.1 } });
  const blurPass = shader(BLUR_FRAGMENT, { t: { value: null }, d: { value: new THREE.Vector2() } });
  const raysPass = shader(GOD_RAYS_FRAGMENT, { t: { value: null }, sp: { value: new THREE.Vector2(0.5, 0.5) } });
  const composite = shader(COMPOSITE_FRAGMENT, {
    t: { value: main.texture },
    b0: { value: levels[0][0].texture },
    b1: { value: levels[1][0].texture },
    b2: { value: levels[2][0].texture },
    b3: { value: levels[3][0].texture },
    b4: { value: levels[4][0].texture },
    g: { value: rays.texture },
    sb: { value: softB.texture },
    gk: { value: 0 },
    dof: { value: 0.55 },
    ex: { value: 1 },
    bs: { value: 0.5 },
    tm: { value: 0 },
    gr: { value: 0.03 },
    ca: { value: 0.0015 },
  });

  const pass = (material: THREE.ShaderMaterial, output: THREE.WebGLRenderTarget | null) => {
    quad.material = material;
    renderer.setRenderTarget(output);
    renderer.render(quadScene, quadCamera);
  };
  const blur = (source: THREE.Texture, output: THREE.WebGLRenderTarget, x: number, y: number) => {
    blurPass.uniforms.t.value = source;
    (blurPass.uniforms.d.value as THREE.Vector2).set(x, y);
    pass(blurPass, output);
  };

  const mirrorCamera = new THREE.PerspectiveCamera();
  const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  const textureMatrix = new THREE.Matrix4();
  const clipPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -WATER_LEVEL + 0.02)];
  const direction = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  let reflectionsOn = true;
  let slowTime = 0;

  const reflectionUniforms: ReflectionUniforms = {
    tRefl: { value: reflection.texture },
    texM: { value: textureMatrix },
    rs: { value: 1 },
    wt: { value: 0 },
  };

  const renderReflection = (hidden: THREE.Object3D[]) => {
    camera.updateMatrixWorld();
    direction.set(0, 0, -1).applyQuaternion(camera.quaternion);
    mirrorCamera.position.copy(camera.position);
    mirrorCamera.position.y = 2 * WATER_LEVEL - mirrorCamera.position.y;
    lookTarget.copy(camera.position).add(direction);
    lookTarget.y = 2 * WATER_LEVEL - lookTarget.y;
    mirrorCamera.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    mirrorCamera.up.y *= -1;
    mirrorCamera.lookAt(lookTarget);
    mirrorCamera.projectionMatrix.copy(camera.projectionMatrix);
    mirrorCamera.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    mirrorCamera.updateMatrixWorld();
    mirrorCamera.matrixWorldInverse.copy(mirrorCamera.matrixWorld).invert();
    textureMatrix.copy(bias).multiply(mirrorCamera.projectionMatrix).multiply(mirrorCamera.matrixWorldInverse);
    hidden.forEach((object) => (object.visible = false));
    renderer.clippingPlanes = clipPlanes;
    renderer.setRenderTarget(reflection);
    renderer.render(scene, mirrorCamera);
    renderer.clippingPlanes = [];
    hidden.forEach((object) => (object.visible = true));
  };

  return {
    reflectionUniforms,
    setSize(width, height) {
      const ratio = renderer.getPixelRatio();
      const w = Math.max(1, Math.round(width * ratio));
      const h = Math.max(1, Math.round(height * ratio));
      const scaled = (shift: number) => [Math.max(1, w >> shift), Math.max(1, h >> shift)] as const;
      main.setSize(w, h);
      reflection.setSize(w >> 1, h >> 1);
      bright.setSize(w >> 1, h >> 1);
      rays.setSize(...scaled(1));
      softA.setSize(...scaled(2));
      softB.setSize(...scaled(2));
      levels.forEach((pair, i) => {
        const divisor = 1 << (i + 1);
        const lw = Math.max(1, (w / divisor) | 0);
        const lh = Math.max(1, (h / divisor) | 0);
        pair[0].setSize(lw, lh);
        pair[1].setSize(lw, lh);
      });
    },
    warm(compile) {
      const jobs: Promise<unknown>[] = [];
      const empty = new THREE.Scene();
      renderer.setRenderTarget(main);
      jobs.push(compile());
      renderer.clippingPlanes = clipPlanes;
      renderer.setRenderTarget(reflection);
      renderer.render(empty, mirrorCamera);
      jobs.push(compile());
      renderer.clippingPlanes = [];
      renderer.render(empty, mirrorCamera);
      materials.forEach((material) => {
        quad.material = material;
        renderer.setRenderTarget(material === composite ? null : bright);
        jobs.push(renderer.compileAsync(quadScene, quadCamera));
      });
      renderer.setRenderTarget(null);
      return Promise.all(jobs);
    },
    render(time, delta, hidden, strength, godRays) {
      slowTime = delta > 0.034 ? slowTime + delta : Math.max(0, slowTime - delta * 0.5);
      if (slowTime > 2.5) reflectionsOn = false;
      reflectionUniforms.rs.value = reflectionsOn ? strength : 0;
      reflectionUniforms.wt.value = time;
      if (reflectionUniforms.rs.value > 0.01) renderReflection(hidden);

      renderer.setRenderTarget(main);
      renderer.render(scene, camera);

      brightPass.uniforms.t.value = main.texture;
      pass(brightPass, bright);
      levels.forEach((pair, i) => {
        const source = i ? levels[i - 1][0] : bright;
        blur(source.texture, pair[1], 1 / pair[1].width, 0);
        blur(pair[1].texture, pair[0], 0, 1 / pair[0].height);
      });

      if (godRays && godRays.k > 0.01) {
        raysPass.uniforms.t.value = bright.texture;
        (raysPass.uniforms.sp.value as THREE.Vector2).set(godRays.x, godRays.y);
        pass(raysPass, rays);
      }
      composite.uniforms.gk.value = godRays ? godRays.k : 0;

      blur(main.texture, softA, 2 / softA.width, 0);
      blur(softA.texture, softB, 0, 2 / softB.height);

      composite.uniforms.ex.value = renderer.toneMappingExposure;
      composite.uniforms.tm.value = time % 10;
      pass(composite, null);
    },
    dispose() {
      targets.forEach((item) => item.dispose());
      materials.forEach((material) => material.dispose());
      quadGeometry.dispose();
    },
  };
}

export function addSeaReflection(material: THREE.MeshStandardMaterial, uniforms: ReflectionUniforms) {
  material.onBeforeCompile = (program) => {
    Object.assign(program.uniforms, uniforms);
    program.vertexShader = program.vertexShader
      .replace("void main() {", SEA_VERTEX_HEAD)
      .replace("#include <project_vertex>", SEA_VERTEX_BODY);
    program.fragmentShader = program.fragmentShader
      .replace("void main() {", SEA_FRAGMENT_HEAD)
      .replace("#include <tonemapping_fragment>", SEA_FRAGMENT_BODY);
  };
  material.needsUpdate = true;
}
