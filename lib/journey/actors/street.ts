import * as THREE from "three";
import type { Frame } from "../chapters/types";
import type { Kit } from "../kit";
import { randomBetween as rnd, smoothstep } from "../math";
import { createCar, type Car } from "./car";

const DUST_COUNT = 90;
const DUST_VERTEX =
  "attribute float aA,aS;varying float vA;void main(){vA=aA;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aS*(300./-mv.z);gl_Position=projectionMatrix*mv;}";
const DUST_FRAGMENT =
  "uniform vec3 col;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d)*vA;if(a<.003)discard;gl_FragColor=vec4(col,a);}";

interface Bird {
  body: THREE.Group;
  left: THREE.Mesh;
  right: THREE.Mesh;
  angle: number;
  radius: number;
  height: number;
  phase: number;
  speed: number;
}

interface Flock {
  group: THREE.Group;
  birds: Bird[];
  center: THREE.Vector3;
  late: boolean;
}

interface Particle {
  life: number;
  velocity: THREE.Vector3;
}

export interface Street {
  car: Car;
  update(frame: Frame): void;
}

export function createStreet(kit: Kit): Street {
  const { scene } = kit;
  const car = createCar(kit);
  scene.add(car.group);

  const birdMaterial = new THREE.MeshBasicMaterial({ color: kit.color(0x24262b), side: THREE.DoubleSide });
  const wing = new THREE.BufferGeometry();
  wing.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.18, 0, 0, 0.22, 0.95, 0, 0.05], 3));
  const birdBody = new THREE.BoxGeometry(0.12, 0.1, 0.5);
  const flocks: Flock[] = [
    [0, 24, -75, 30, 10],
    [6, 17, -178, 16, 7],
  ].map(([cx, cy, cz, radius, count], index) => {
    const group = new THREE.Group();
    scene.add(group);
    const birds: Bird[] = [];
    for (let i = 0; i < count; i++) {
      const body = new THREE.Group();
      const left = new THREE.Mesh(wing, birdMaterial);
      const right = new THREE.Mesh(wing, birdMaterial);
      right.scale.x = -1;
      body.add(left, right, new THREE.Mesh(birdBody, birdMaterial));
      body.scale.setScalar(rnd(0.9, 1.3));
      group.add(body);
      birds.push({
        body,
        left,
        right,
        angle: (i / count) * Math.PI * 2 * 0.35 + rnd(-0.1, 0.1),
        radius: radius + rnd(-4, 4),
        height: rnd(-2, 2),
        phase: rnd(0, 6),
        speed: rnd(0.9, 1.1),
      });
    }
    return { group, birds, center: new THREE.Vector3(cx, cy, cz), late: index > 0 };
  });

  const traffic = [0x2b3a55, 0x5a6b4a, 0x3a3d44].map((hex) => {
    const other = createCar(kit);
    other.paint.color.set(hex);
    other.group.rotation.y = Math.PI;
    other.group.visible = false;
    scene.add(other.group);
    return other;
  });

  const positions = new Float32Array(DUST_COUNT * 3);
  const alphas = new Float32Array(DUST_COUNT);
  const sizes = new Float32Array(DUST_COUNT);
  const particles: Particle[] = [];
  for (let i = 0; i < DUST_COUNT; i++) {
    particles.push({ life: 0, velocity: new THREE.Vector3() });
    positions[i * 3 + 1] = -99;
  }
  const dustGeometry = new THREE.BufferGeometry();
  const positionAttribute = new THREE.BufferAttribute(positions, 3);
  const alphaAttribute = new THREE.BufferAttribute(alphas, 1);
  const sizeAttribute = new THREE.BufferAttribute(sizes, 1);
  dustGeometry.setAttribute("position", positionAttribute);
  dustGeometry.setAttribute("aA", alphaAttribute);
  dustGeometry.setAttribute("aS", sizeAttribute);
  const dustColor = new THREE.Color(0.85, 0.7, 0.6);
  const dustMaterial = new THREE.ShaderMaterial({
    uniforms: { col: { value: dustColor } },
    transparent: true,
    depthWrite: false,
    vertexShader: DUST_VERTEX,
    fragmentShader: DUST_FRAGMENT,
  });
  const dust = new THREE.Points(dustGeometry, dustMaterial);
  dust.frustumCulled = false;
  scene.add(dust);
  let nextParticle = 0;

  const up = new THREE.Vector3(0, 1, 0);
  const spawn = new THREE.Vector3();

  return {
    car,
    update({ time, delta, progress, scroll, cameraTarget, reducedMotion, ground, horizon }) {
      let x = 8.6;
      let z = -163;
      let turn = 0;
      let moving = 0;
      if (progress >= 0.31 && progress < 0.6) {
        z = Math.min(-186, cameraTarget.z - 11.5);
        x = 0.8 + Math.sin(z * 0.08) * 0.25;
        moving = Math.abs(scroll - progress) * 400;
        turn = Math.cos(z * 0.08) * 0.02;
        car.group.visible = true;
      } else if (progress >= 0.6) {
        x = 1.2;
        z = -388;
        car.group.visible = progress < 0.7;
      } else {
        car.group.visible = progress > 0.12;
      }
      if (progress >= 0.285 && progress < 0.31) {
        const l = smoothstep(0.285, 0.31, progress);
        const u = 1 - l;
        x = 8.6 * u * u + 0.8 * (1 - u * u);
        z = -163 * u * u - 332 * l * u - 186 * l * l;
        const dx = 2 * u * (0.8 - 8.6);
        const dz = 2 * u * (-166 + 163) + 2 * l * (-186 + 166);
        turn = Math.atan2(-dx, -dz) * Math.min(1, l * 5);
        car.group.visible = true;
        moving = 0.02;
      }
      car.group.position.set(x, 0, z);
      car.group.rotation.y = turn;
      car.body.position.y = moving > 0.01 ? Math.sin(time * 22) * 0.012 : 0;
      car.wheels.forEach((wheel) => (wheel.rotation.x -= moving * delta * 30));

      if (car.group.visible && moving > 0.01 && !reducedMotion) {
        const count = Math.min(3, 1 + Math.floor(moving * 4));
        for (let k = 0; k < count; k++) {
          const i = nextParticle++ % DUST_COUNT;
          const particle = particles[i];
          spawn.set(rnd(-0.7, 0.7), 0.15, 1.9).applyAxisAngle(up, turn).add(car.group.position);
          positions[i * 3] = spawn.x;
          positions[i * 3 + 1] = spawn.y;
          positions[i * 3 + 2] = spawn.z;
          particle.life = 1;
          particle.velocity.set(rnd(-0.4, 0.4), rnd(0.3, 0.8), rnd(0.6, 1.6));
          sizes[i] = rnd(0.6, 1);
        }
      }
      particles.forEach((particle, i) => {
        if (particle.life <= 0) {
          alphas[i] = 0;
          return;
        }
        particle.life -= delta / 1.4;
        positions[i * 3] += particle.velocity.x * delta;
        positions[i * 3 + 1] += particle.velocity.y * delta;
        positions[i * 3 + 2] += particle.velocity.z * delta;
        sizes[i] += delta * 1.6;
        alphas[i] = Math.max(0, particle.life) * 0.35;
      });
      positionAttribute.needsUpdate = true;
      alphaAttribute.needsUpdate = true;
      sizeAttribute.needsUpdate = true;
      dustColor.copy(ground).lerp(horizon, 0.3);

      const rush = progress > 0.3 && progress < 0.6;
      traffic.forEach((other, i) => {
        other.group.visible = rush;
        if (!rush) return;
        const oz = cameraTarget.z - 150 + ((time * 13 + i * 48) % 144);
        other.group.visible = oz < cameraTarget.z - 8;
        other.group.position.set(-2.75, 0, oz);
        other.wheels.forEach((wheel) => (wheel.rotation.x += delta * 15));
      });

      flocks.forEach((flock) => {
        const on = flock.late ? progress > 0.2 && progress < 0.32 : progress < 0.16;
        flock.group.visible = on;
        if (!on) return;
        flock.birds.forEach((bird) => {
          const angle = bird.angle + time * 0.12 * bird.speed;
          bird.body.position.set(
            flock.center.x + Math.cos(angle) * bird.radius,
            flock.center.y + bird.height + Math.sin(time * 0.7 + bird.phase) * 0.6,
            flock.center.z + Math.sin(angle) * bird.radius * 0.6,
          );
          bird.body.rotation.y = -angle;
          const flap = reducedMotion ? 0.2 : Math.sin(time * 9 * bird.speed + bird.phase) * 0.55;
          bird.left.rotation.z = flap;
          bird.right.rotation.z = -flap;
        });
      });
    },
  };
}
