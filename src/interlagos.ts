import * as THREE from 'three';

type Box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number, tilt?: number) => void;
type Model = (box: Box) => void;
const ink = 0x263937, cream = 0xffe6ae, yellow = 0xf8c72f, green = 0x078855, blue = 0x244da1;

export function brazilFlag(box: Box, x: number, y: number, z: number, fly = 1) {
  box(0.08, 1.72, 0.08, cream, x, y - 0.16, z);
  for (let u = 0; u < 7; u++) {
    const wave = Math.sin(u * 0.9) * 0.09;
    for (let v = -2; v <= 2; v++) {
      const diamond = Math.abs(u - 3) + Math.abs(v) <= 2;
      const color = u === 3 && Math.abs(v) <= 1 ? blue : diamond ? yellow : green;
      box(0.19, 0.15, 0.06, color, x + fly * (0.13 + u * 0.18), y + v * 0.15 + 0.39, z + wave);
    }
  }
}

const helmet: Model = (box) => {
  box(5.8, 0.62, 1.7, 0x67675d, 0, 0.31, 0);
  box(5.4, 2.75, 0.48, 0x217765, 0, 1.98, 0);
  box(5.4, 0.46, 0.5, 0x176052, 0, 0.84, 0);
  box(3.09, 2.33, 0.14, yellow, -0.26, 2.06, 0.26);
  box(2.54, 0.34, 0.14, yellow, -0.35, 3.34, 0.26);
  box(1.32, 0.75, 0.18, ink, 0.71, 2.53, 0.35);
  box(0.94, 0.11, 0.18, 0xa4d7cb, 0.89, 2.75, 0.45);
  box(2.92, 0.19, 0.18, green, -0.27, 1.95, 0.35);
  box(2.76, 0.13, 0.18, blue, -0.34, 1.76, 0.35);
  for (const x of [-2.36, 2.36]) box(0.17, 1.23, 0.18, cream, x, 1.99, 0.27);
};

const lookout: Model = (box) => {
  const orange = 0xec7833;
  box(3.0, 0.22, 2.45, 0x7c735f, 0, 0.11, 0);
  box(2.55, 0.87, 1.90, orange, 0, 0.66, 0);
  box(2.52, 0.17, 0.14, cream, 0, 1.05, 0.97);
  for (const x of [-1.14, 1.14]) {
    for (const z of [-0.85, 0.85]) box(0.14, 1.8, 0.15, orange, x, 1.79, z);
  }
  box(2.98, 0.2, 2.28, orange, 0, 2.75, 0);
  box(2.98, 0.12, 0.12, cream, 0, 2.69, 1.16);
  for (const x of [-0.48, 0.42]) {
    box(0.36, 0.59, 0.27, yellow, x, 1.39, 0.37);
    box(0.24, 0.29, 0.24, 0xa96e46, x, 1.81, 0.37);
    box(0.33, 0.12, 0.33, cream, x, 1.99, 0.37);
  }
  box(0.07, 0.78, 0.07, ink, 0.83, 1.63, 0.72, -0.55);
  box(0.72, 0.39, 0.09, green, 1.17, 1.86, 0.72);
};

const houses: Model = (box) => {
  const plaster = [0xe7a85d, 0x88c1ad, 0xe48a7b, 0x83a8ce, 0xf4d78c];
  for (const [i, [x, z, floor]] of [
    [-2.35, 1.2, 0], [0, 1.1, 0.14], [2.35, 1.1, 0.11],
    [-1.48, -0.85, 1.48], [1.36, -0.91, 1.72],
  ].entries()) {
    const h = 1.73 + (i % 3) * 0.24;
    box(2.14, floor + 0.16, 1.72, 0x9b775f, x, (floor + 0.16) / 2, z);
    box(1.97, h, 1.57, plaster[i], x, floor + h / 2, z);
    for (const side of [-1, 1]) {
      box(1.18, 0.15, 1.84, i % 2 ? 0xb75039 : 0x9e412a, x + side * 0.53, floor + h + 0.21, z, -side * 0.36);
      box(0.36, 0.42, 0.06, ink, x + side * 0.51, floor + h - 0.47, z + 0.80);
      box(0.45, 0.08, 0.16, cream, x + side * 0.51, floor + h - 0.70, z + 0.81);
    }
    box(0.44, 0.81, 0.065, 0x4b6b63, x, floor + 0.41, z + 0.8);
    box(1.94, 0.14, 0.12, cream, x, floor + 0.13, z + 0.79);
  }
  for (const [i, color] of [cream, blue, yellow, 0xd97275].entries())
    box(0.31, 0.4, 0.055, color, -0.61 + i * 0.37, 2.87, 0.16);
  box(1.67, 0.031, 0.035, ink, -0.02, 3.07, 0.16);
};

const feira: Model = (box) => {
  box(4.3, 0.19, 2.7, 0xad8862, 0, 0.1, 0);
  box(3.9, 0.94, 0.87, 0xd27144, 0, 0.64, 0.34);
  box(4.12, 0.14, 1.02, cream, 0, 1.15, 0.34);
  for (const x of [-1.93, 1.93])
    for (const z of [-0.95, 0.94]) box(0.1, 2.51, 0.1, ink, x, 1.37, z);
  for (let i = 0; i < 8; i++)
    box(0.56, 0.15, 2.29, i % 2 ? cream : 0x1b927e, (i - 3.5) * 0.56, 2.73, 0);
  for (const [i, color] of [yellow, 0xe38848, green, 0xda613e].entries()) {
    box(0.58, 0.19, 0.47, 0x876544, -1.29 + i * 0.81, 1.3, 0.46);
    box(0.44, 0.14, 0.33, color, -1.29 + i * 0.81, 1.44, 0.46);
  }
  box(1.5, 0.35, 0.09, 0x28524a, 0, 2.45, 1.19);
  for (const x of [-0.49, 0, 0.49]) box(0.25, 0.08, 0.06, cream, x, 2.47, 1.25);
};

const boat: Model = (box) => {
  box(1.38, 0.34, 2.7, 0xe5a53b, 0, 0.23, 0);
  box(0.92, 0.29, 0.58, 0xe5a53b, 0, 0.23, 1.47);
  box(0.63, 0.26, 0.39, 0xe5a53b, 0, 0.23, 1.8);
  box(1.21, 0.08, 2.49, cream, 0, 0.43, 0);
  box(0.91, 0.065, 1.82, 0x6f6045, 0, 0.48, -0.16);
  for (const z of [-0.71, 0.55]) box(1.04, 0.1, 0.22, cream, 0, 0.56, z);
  box(0.26, 0.46, 0.25, blue, 0, 0.37, -1.48);
};

export const interlagosSetPieces = [
  { name: 'Senna tribute', sample: 378, side: 1, radius: 3.1, draw: helmet },
  { name: 'Lago marshal post', sample: 510, side: 1, radius: 2.35, draw: lookout },
  { name: 'Infield feira', sample: 600, side: 1, radius: 2.7, draw: feira },
  { name: 'Junção hillside', sample: 767, side: 1, radius: 4.0, draw: houses },
];

export function buildInterlagosModel(name: string, draw: Model, geometry: THREE.BoxGeometry, material: THREE.MeshBasicMaterial) {
  const boxes: { matrix: THREE.Matrix4; color: number }[] = [];
  const prop = new THREE.Object3D();
  draw((w, h, d, color, x, y, z, tilt = 0) => {
    prop.position.set(x, y, z);
    prop.rotation.z = tilt;
    prop.scale.set(w, h, d);
    prop.updateMatrix();
    boxes.push({ matrix: prop.matrix.clone(), color });
  });
  const mesh = new THREE.InstancedMesh(geometry, material, boxes.length);
  const color = new THREE.Color();
  boxes.forEach((box, i) => {
    mesh.setMatrixAt(i, box.matrix);
    mesh.setColorAt(i, color.setHex(box.color));
  });
  mesh.name = name;
  return mesh;
}

export const interlagosBoat = boat;
