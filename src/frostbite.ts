import * as THREE from 'three';

type Box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number) => THREE.Object3D;

const snow = 0xf4f8fb, navy = 0x213955, timber = 0x684536, gold = 0xffca78;
const coral = 0xd15b40, teal = 0x238690, blue = 0x426fb3;

export function alpineSign(parent: THREE.Group, title: string, subtitle: string, width: number,
  x: number, y: number, z: number, color = navy) {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 48;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#eff6fc';
  g.fillRect(0, 0, 160, 48);
  g.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
  g.fillRect(3, 3, 154, 42);
  g.fillStyle = '#eff6fc';
  g.textAlign = 'center';
  g.font = 'bold 18px monospace';
  g.fillText(title, 80, 22);
  g.font = 'bold 11px monospace';
  g.fillText(subtitle, 80, 37);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(width, width * 0.3),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  sign.position.set(x, y, z);
  parent.add(sign);
  return sign;
}

export function drawSkiRack(box: Box) {
  for (const x of [-0.86, 0.86]) box(0.14, 1.03, 0.31, timber, x, 0.51, 0);
  box(1.9, 0.13, 0.16, timber, 0, 0.78, 0);
  for (const [i, color] of [teal, gold, coral].entries()) {
    for (const d of [-0.1, 0.1]) {
      const x = (i - 1) * 0.53 + d;
      box(0.12, 1.28 + 0.1 * i, 0.10, color, x, 0.71, 0.17).rotation.x = -0.23;
      box(0.125, 0.16, 0.11, navy, x, 0.56, 0.2);
    }
  }
}

export function drawFisher(box: Box, color: number) {
  box(0.76, 0.39, 0.63, navy, 0, 0.20, -0.14);
  box(0.57, 0.58, 0.47, color, 0, 0.69, 0);
  box(0.36, 0.36, 0.35, color, 0, 1.15, 0);
  box(0.25, 0.17, 0.035, 0xe1b391, 0, 1.13, 0.184);
  box(0.39, 0.11, 0.41, gold, 0, 1.31, 0);
  box(0.13, 0.12, 0.13, gold, 0, 1.43, 0);
  for (const x of [-0.19, 0.19]) {
    box(0.21, 0.24, 0.37, navy, x, 0.13, 0.34);
    box(0.15, 0.16, 0.35, color, x * 1.51, 0.73, 0.24).rotation.x = -0.3;
  }
  box(0.045, 0.045, 1.04, timber, 0.26, 0.84, 0.75).rotation.x = 0.27;
  box(0.025, 0.29, 0.025, snow, 0.26, 0.55, 1.25);
}

export function drawRescueSled(box: Box) {
  for (const x of [-0.48, 0.48]) {
    box(0.08, 0.11, 1.95, navy, x, 0.05, 0);
    box(0.08, 0.11, 0.35, navy, x, 0.14, 0.99).rotation.x = -0.55;
    box(0.09, 0.21, 0.1, navy, x, 0.21, -0.7);
    box(0.09, 0.21, 0.1, navy, x, 0.21, 0.6);
  }
  box(1.1, 0.15, 1.9, coral, 0, 0.34, 0);
  box(0.83, 0.24, 1.2, coral, 0, 0.53, -0.18);
  box(0.35, 0.015, 0.10, snow, 0, 0.66, -0.18);
  box(0.10, 0.015, 0.36, snow, 0, 0.66, -0.18);
}

export function liftChairPose(time: number, index: number, count: number, high: number, low: number,
  x: number, ridge: number, base: number) {
  const cycle = time * 0.035 + index / count;
  const phase = ((cycle % 1) + 1) % 1;
  const outbound = phase < 0.5;
  const t = outbound ? phase * 2 : (1 - phase) * 2;
  return {
    x: x + (outbound ? -1.5 : 1.5),
    y: THREE.MathUtils.lerp(low, high, t),
    z: THREE.MathUtils.lerp(base, ridge, t),
    yaw: outbound ? Math.PI : 0,
    sway: Math.sin(time * 2 + index * 1.8) * 0.075,
    scale: Math.min(1, t * 34, (1 - t) * 34),
  };
}

export function createLiftChairs(unitBox: THREE.BoxGeometry, x: number,
  base: number, ridge: number, low: number, high: number) {
  const group = new THREE.Group();
  group.name = 'frostbite-lift-chairs';
  const count = 8;
  const parts = [
    { color: navy, boxes: [[0.09, 1.12, 0.09, 0, -0.55, 0], [1.07, 0.07, 0.09, 0, -1.44, 0.38]] },
    { color: coral, boxes: [[1.24, 0.13, 0.72, 0, -1.50, 0], [1.24, 0.55, 0.09, 0, -1.23, -0.32]] },
    { color: gold, boxes: [[0.18, 0.18, 0.095, 0, -1.12, -0.33]] },
  ].map(({ color, boxes }) => {
    const mesh = new THREE.InstancedMesh(unitBox, new THREE.MeshBasicMaterial({ color, toneMapped: false }), count * boxes.length);
    mesh.frustumCulled = false;
    group.add(mesh);
    return { boxes, mesh };
  });
  const chair = new THREE.Object3D(), box = new THREE.Object3D(), matrix = new THREE.Matrix4();
  const update = (time: number) => {
    for (let i = 0; i < count; i++) {
      const p = liftChairPose(time, i, count, high, low, x, ridge, base);
      chair.position.set(p.x, p.y, p.z);
      chair.rotation.set(0, p.yaw, p.sway);
      chair.scale.setScalar(p.scale);
      chair.updateMatrix();
      for (const { boxes, mesh } of parts) boxes.forEach(([w, h, d, bx, by, bz], j) => {
        box.position.set(bx, by, bz);
        box.scale.set(w, h, d);
        box.updateMatrix();
        mesh.setMatrixAt(i * boxes.length + j, matrix.multiplyMatrices(chair.matrix, box.matrix));
      });
    }
    for (const { mesh } of parts) mesh.instanceMatrix.needsUpdate = true;
  };
  return { group, update };
}
