import * as THREE from "three";
import type { Kit } from "../kit";

type Pose = "stand" | "sit";

interface Leg {
  hip: THREE.Group;
  knee: THREE.Group;
}

interface Arm {
  shoulder: THREE.Group;
  elbow: THREE.Group;
  hand: THREE.Group;
}

export interface Avatar {
  group: THREE.Group;
  setModel(model: THREE.Group): void;
  update(time: number, progress: number): void;
}

function roundedRectangle(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

export function createAvatar(kit: Kit): Avatar {
  const group = new THREE.Group();
  const material = (hex: number, roughness = 0.75) =>
    new THREE.MeshStandardMaterial({ color: kit.color(hex), roughness, metalness: 0 });
  const skin = material(0xd59a72, 0.62);
  const beard = material(0x221713, 0.95);
  const tee = material(0x9d9c99, 0.95);
  const jeans = material(0x46698f, 0.88);
  const shoe = material(0xeeeeee, 0.55);
  const sole = material(0xc9c9cb, 0.6);
  const cap = material(0x151619, 0.8);
  const headphones = material(0x18191d, 0.4);
  const cushion = material(0x2a2b30, 0.9);
  const frame = material(0x0d0e10, 0.3);
  const white = material(0xffffff, 0.3);
  const pupil = material(0x1a120e, 0.2);
  const lip = material(0x5a2c24, 0.6);
  const watch = material(0x111214, 0.35);
  const brow = material(0x1b1210, 0.9);

  const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const segment = (top: number, bottom: number, height: number, mat: THREE.Material) => {
    const geometry = new THREE.CylinderGeometry(top, bottom, height, 20);
    geometry.translate(0, -height / 2, 0);
    return new THREE.Mesh(geometry, mat);
  };
  const lathe = (points: number[][], mat: THREE.Material, depth = 1) => {
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 28), mat);
    mesh.scale.z = depth;
    return mesh;
  };

  const legs: Leg[] = [-1, 1].map((side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.105, 0.9, 0);
    group.add(hip);
    hip.add(segment(0.105, 0.088, 0.44, jeans));
    add(hip, new THREE.SphereGeometry(0.088, 16, 12), jeans, 0, -0.44, 0);
    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);
    knee.add(segment(0.087, 0.09, 0.38, jeans));
    add(knee, new THREE.SphereGeometry(0.085, 20, 14), shoe, 0, -0.4, 0.05).scale.set(0.95, 0.62, 1.75);
    add(knee, new THREE.CylinderGeometry(0.09, 0.09, 0.045, 24), sole, 0, -0.445, 0.05).scale.set(1, 1, 1.8);
    add(knee, new THREE.BoxGeometry(0.06, 0.012, 0.07), material(0xf8f8f8, 0.5), 0, -0.36, 0.1).rotation.x = -0.5;
    return { hip, knee };
  });
  group.add(lathe([[0, 0.84], [0.2, 0.84], [0.215, 0.92], [0.205, 1.02], [0, 1.02]], jeans, 0.7));

  const torso = new THREE.Group();
  torso.position.y = 1.06;
  group.add(torso);
  torso.add(
    lathe(
      [[0, -0.1], [0.215, -0.1], [0.225, 0], [0.245, 0.16], [0.26, 0.32], [0.262, 0.44], [0.235, 0.53], [0.16, 0.6], [0.08, 0.625], [0, 0.625]],
      tee,
      0.7,
    ),
  );
  add(torso, new THREE.TorusGeometry(0.065, 0.011, 8, 24), material(0x8e8d8a, 0.95), 0, 0.62, 0.012).rotation.x = Math.PI / 2;
  const neck = segment(0.06, 0.066, 0.14, skin);
  neck.position.y = 0.74;
  torso.add(neck);

  const head = new THREE.Group();
  head.position.y = 0.84;
  head.scale.setScalar(1.22);
  torso.add(head);
  add(head, new THREE.SphereGeometry(0.15, 32, 24), skin).scale.set(0.96, 1.06, 1);
  [-1, 1].forEach((side) => add(head, new THREE.SphereGeometry(0.035, 12, 10), skin, side * 0.143, -0.005, -0.005).scale.set(0.5, 1, 0.8));
  add(head, new THREE.SphereGeometry(0.155, 32, 18, Math.PI / 2 - 1.5, 3, Math.PI * 0.6, Math.PI * 0.34), beard).scale.set(0.97, 1.06, 1.03);
  add(head, new THREE.SphereGeometry(0.05, 14, 10), beard, 0, -0.14, 0.07).scale.set(1.25, 0.8, 1);
  add(head, new THREE.SphereGeometry(0.154, 28, 14, Math.PI + 0.1, Math.PI - 0.2, Math.PI * 0.22, Math.PI * 0.4), beard).scale.set(0.97, 1.06, 1.01);
  [-1, 1].forEach((side) => (add(head, new THREE.BoxGeometry(0.03, 0.07, 0.08), beard, side * 0.142, 0.03, -0.01).rotation.z = side * 0.12));
  add(head, new THREE.TorusGeometry(0.034, 0.011, 8, 16, Math.PI), beard, 0, -0.05, 0.143).scale.set(1.1, 0.5, 1);
  add(head, new THREE.TorusGeometry(0.024, 0.0045, 6, 14, Math.PI * 0.8), lip, 0, -0.07, 0.146).rotation.z = Math.PI * 1.1;
  add(head, new THREE.SphereGeometry(0.024, 12, 10), skin, 0, -0.015, 0.152).scale.set(1, 1, 1.1);
  [-1, 1].forEach((side) => {
    add(head, new THREE.SphereGeometry(0.026, 14, 12), white, side * 0.05, 0.018, 0.13).scale.set(1, 1.1, 0.55);
    add(head, new THREE.SphereGeometry(0.014, 10, 8), pupil, side * 0.048, 0.016, 0.142);
    add(head, new THREE.BoxGeometry(0.055, 0.014, 0.016), brow, side * 0.052, 0.068, 0.137).rotation.z = -side * 0.12;
  });
  [-1, 1].forEach((side) => {
    const outline = roundedRectangle(0.088, 0.064, 0.016);
    outline.holes.push(roundedRectangle(0.066, 0.044, 0.01));
    add(head, new THREE.ExtrudeGeometry(outline, { depth: 0.012, bevelEnabled: false, curveSegments: 6 }), frame, side * 0.051, 0.018, 0.148).rotation.y = side * 0.12;
    add(head, new THREE.BoxGeometry(0.01, 0.012, 0.13), frame, side * 0.1, 0.025, 0.085);
  });
  add(head, new THREE.BoxGeometry(0.024, 0.01, 0.01), frame, 0, 0.026, 0.158);
  add(head, new THREE.SphereGeometry(0.163, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), cap, 0, 0.055, 0).scale.set(1, 0.86, 1.05);
  add(head, new THREE.CylinderGeometry(0.164, 0.164, 0.035, 32), cap, 0, 0.055, 0).scale.z = 1.05;
  add(head, new THREE.SphereGeometry(0.016, 10, 8), cap, 0, 0.195, 0);
  const brim = add(head, new THREE.CylinderGeometry(0.12, 0.12, 0.02, 24, 1, false, -Math.PI / 2, Math.PI), cap, 0, 0.06, 0.15);
  brim.rotation.y = Math.PI / 2;
  brim.rotation.x = 0.22;
  brim.scale.set(1.15, 1, 1);
  const logoTexture = kit.canvasTexture(
    (x) => {
      x.fillStyle = "#fff";
      x.font = `800 100px ${kit.fonts.body}`;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText("100", 128, 68);
    },
    256,
    128,
  );
  const logoMaterial = new THREE.MeshBasicMaterial({ map: logoTexture, transparent: true, depthWrite: false });
  add(head, new THREE.PlaneGeometry(0.12, 0.06), logoMaterial, 0, 0.13, 0.148).rotation.x = -0.5;
  add(head, new THREE.TorusGeometry(0.178, 0.017, 10, 32, Math.PI), headphones, 0, 0.02, -0.01).scale.y = 1.08;
  [-1, 1].forEach((side) => {
    const cup = add(head, new THREE.CylinderGeometry(0.062, 0.066, 0.055, 24), headphones, side * 0.168, -0.005, 0);
    cup.rotation.z = Math.PI / 2;
    cup.scale.set(1, 1, 1.22);
    const pad = add(head, new THREE.TorusGeometry(0.052, 0.016, 8, 20), cushion, side * 0.145, -0.005, 0);
    pad.rotation.y = Math.PI / 2;
    pad.scale.set(1.22, 1, 1);
  });

  const arms: Arm[] = [-1, 1].map((side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.27, 0.49, 0);
    torso.add(shoulder);
    add(shoulder, new THREE.SphereGeometry(0.09, 16, 12), tee);
    shoulder.add(segment(0.09, 0.083, 0.17, tee));
    shoulder.add(segment(0.064, 0.056, 0.29, skin));
    const elbow = new THREE.Group();
    elbow.position.y = -0.29;
    shoulder.add(elbow);
    add(elbow, new THREE.SphereGeometry(0.052, 14, 10), skin);
    elbow.add(segment(0.055, 0.045, 0.25, skin));
    const hand = new THREE.Group();
    hand.position.y = -0.27;
    elbow.add(hand);
    add(hand, new THREE.SphereGeometry(0.05, 16, 12), skin, 0, -0.02, 0).scale.set(0.75, 1.15, 0.55);
    for (let k = 0; k < 4; k++) {
      add(hand, new THREE.CylinderGeometry(0.011, 0.01, 0.06, 8), skin, 0, -0.075, (k - 1.5) * 0.018).rotation.x = (k - 1.5) * 0.05;
    }
    add(hand, new THREE.SphereGeometry(0.016, 10, 8), skin, -side * 0.025, -0.025, 0.03).scale.set(1, 1.8, 1);
    if (side < 0) {
      add(elbow, new THREE.CylinderGeometry(0.048, 0.048, 0.03, 18), watch, 0, -0.22, 0);
      add(elbow, new THREE.BoxGeometry(0.012, 0.036, 0.03), watch, side * 0.045, -0.22, 0);
    }
    return { shoulder, elbow, hand };
  });
  group.traverse((object) => {
    if (object instanceof THREE.Mesh && object.material !== logoMaterial) object.castShadow = true;
  });

  let model: THREE.Group | null = null;
  let modelHead: THREE.Object3D | null = null;
  let modelBody: THREE.Object3D | null = null;
  const built = group.children.slice();

  const pose = (time: number, current: Pose) => {
    const breath = Math.sin(time * 1.6) * 0.012;
    torso.scale.y = 1 + breath * 0.6;
    if (current === "sit") {
      arms.forEach((arm) => {
        arm.elbow.rotation.z = 0;
        arm.hand.visible = true;
      });
      legs.forEach((leg) => {
        leg.hip.rotation.x = -1.45;
        leg.knee.rotation.x = 1.45;
      });
      torso.position.y = 0.62;
      torso.rotation.x = 0.12;
      arms.forEach((arm, i) => {
        arm.shoulder.rotation.x = -0.75 + Math.sin(time * 12 + i * 2) * 0.04;
        arm.shoulder.rotation.z = (i ? 1 : -1) * 0.12;
        arm.elbow.rotation.x = -0.95;
      });
      head.rotation.x = 0.12;
      head.rotation.y = Math.sin(time * 0.4) * 0.12;
      return;
    }
    legs.forEach((leg) => {
      leg.hip.rotation.x = 0;
      leg.knee.rotation.x = 0;
    });
    torso.position.y = 1.06;
    torso.rotation.x = 0;
    arms.forEach((arm, i) => {
      const side = i ? 1 : -1;
      arm.shoulder.rotation.x = Math.sin(time * 1.1 + i) * 0.03;
      arm.shoulder.rotation.z = side * (0.13 + breath);
      arm.elbow.rotation.x = -0.18;
      arm.elbow.rotation.z = -side * 0.05;
      arm.hand.visible = true;
    });
    head.rotation.y = Math.sin(time * 0.35) * 0.35;
    head.rotation.x = -0.05 + Math.sin(time * 0.5) * 0.03;
  };

  return {
    group,
    setModel(next) {
      model = next;
      next.traverse((object) => {
        if (object.name === "Head") modelHead = object;
        if (object.name === "Body") modelBody = object;
      });
      group.add(next);
    },
    update(time, progress) {
      let current: Pose = "stand";
      group.visible = true;
      if (progress < 0.13) {
        group.position.set(1.8, 0, 0.9);
        group.rotation.y = Math.PI + 0.25;
      } else if (progress < 0.31) {
        group.position.set(5.6, 0, -160);
        group.rotation.y = 0.55;
      } else if (progress > 0.9) {
        group.position.set(0, 6.4, -571.75);
        group.rotation.y = Math.PI;
        current = "sit";
      } else {
        group.visible = false;
      }
      pose(time, current);
      if (!model) return;
      const standing = current !== "sit";
      model.visible = true;
      built.forEach((part) => (part.visible = false));
      model.position.y = standing ? 0 : -0.2;
      model.rotation.x = standing ? 0 : 0.06;
      if (modelHead) {
        modelHead.rotation.y = Math.sin(time * 0.35) * 0.3;
        modelHead.rotation.x = Math.sin(time * 0.5) * 0.03;
      }
      if (modelBody) modelBody.scale.y = 1 + Math.sin(time * 1.6) * 0.006;
    },
  };
}
