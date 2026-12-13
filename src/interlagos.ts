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
  const plaster = [0xf4bb74, 0x88c1ad, 0xe48a7b, 0x83a8ce, 0xf4d78c, 0xce9abc, 0xece1ca];
  for (let row = 0; row < 3; row++) {
    const z = 3.4 - row * 3.3, floor = 0.45 + row * 1.32;
    box(15.6, floor, 3.1, [0xb28a71, 0x987661, 0x836a52][row], 0, floor / 2, z);
    box(15.6, 0.11, 0.83, 0xe1b38c, 0, floor + 0.03, z + 1.06);
    for (let col = 0; col < 6; col++) {
      const i = row * 6 + col, x = (col - 2.5) * 2.5 + (row % 2 ? 0.20 : -0.15);
      const w = 1.54 + i % 4 * 0.18, h = 1.48 + i % 4 * 0.22;
      box(w, h, 1.65, plaster[i % plaster.length], x, floor + h / 2, z);
      for (const side of [-1, 1]) {
        for (let tile = 0; tile < 8; tile++) {
          box(w * 0.56, 0.14, 0.24, [0xa4432b, 0xba5437, 0xcd6845][(tile + i) % 3],
            x + side * w * 0.26, floor + h + 0.16, z + (tile - 3.5) * 0.24, -side * 0.36);
        }
        box(0.32, 0.37, 0.07, ink, x + side * w * 0.31, floor + h - 0.44, z + 0.84);
        box(0.41, 0.09, 0.15, cream, x + side * w * 0.31, floor + h - 0.64, z + 0.87);
      }
      box(0.42, 0.78, 0.065, 0x4b6b63, x, floor + 0.39, z + 0.84);
      if (i % 3 === 0) {
        box(0.64, 0.48, 0.64, 0x326997, x, floor + h + 0.47, z - 0.42);
        box(0.68, 0.09, 0.68, 0x5995bd, x, floor + h + 0.75, z - 0.42);
      }
      if (i % 2 === 0) {
        for (const dx of [-0.91, 0.91]) box(0.07, 0.9, 0.07, ink, x + dx, floor + 0.45, z + 1.39);
        box(1.82, 0.031, 0.03, cream, x, floor + 0.89, z + 1.39);
        for (let j = 0; j < 4; j++)
          box(0.27, 0.28 + j % 2 * 0.1, 0.045, plaster[(i + j + 2) % plaster.length],
            x + (j - 1.5) * 0.36, floor + 0.74, z + 1.41);
      }
    }
  }
  box(15.6, 0.55, 0.36, 0x138576, 0, 0.29, 5.13);
  for (let i = 0; i < 25; i++) {
    const x = (i - 12) * 0.58;
    box(0.69, 0.22, 0.05, i % 3 ? cream : yellow, x, 0.28, 5.33, i % 2 ? -0.49 : 0.49);
  }
};

const feira = (awning: number): Model => (box) => {
  box(4.3, 0.19, 2.7, 0xad8862, 0, 0.1, 0);
  box(3.9, 0.94, 0.87, 0xd27144, 0, 0.64, 0.34);
  box(4.12, 0.14, 1.02, cream, 0, 1.15, 0.34);
  for (const x of [-1.93, 1.93])
    for (const z of [-0.95, 0.94]) box(0.1, 2.51, 0.1, ink, x, 1.37, z);
  for (let i = 0; i < 8; i++)
    box(0.56, 0.15, 2.29, i % 2 ? cream : awning, (i - 3.5) * 0.56, 2.73, 0);
  for (const [i, color] of [yellow, 0xe38848, green, 0xda613e].entries()) {
    box(0.58, 0.19, 0.47, 0x876544, -1.29 + i * 0.81, 1.3, 0.46);
    box(0.44, 0.14, 0.33, color, -1.29 + i * 0.81, 1.44, 0.46);
  }
  box(1.5, 0.35, 0.09, 0x28524a, 0, 2.45, 1.19);
  for (const x of [-0.49, 0, 0.49]) box(0.25, 0.08, 0.06, cream, x, 2.47, 1.25);
};

const foodCourt: Model = (box) => {
  for (const [i, awning] of [0x1b927e, 0xd56343, 0x5975ad].entries()) {
    feira(awning)((w, h, d, color, x, y, z, tilt) =>
      box(w * 0.31, h * 0.83, d, color, x * 0.31 + (i - 1) * 1.45, y * 0.83, z, tilt));
  }
};

function fan(box: Box, x: number, y: number, z: number, i: number, press = false) {
  const shirt = [yellow, green, cream, 0xd65d43, 0x65b4d1][i % 5];
  box(0.29, 0.27, 0.25, ink, x, y + 0.14, z);
  box(0.37, 0.41, 0.29, press ? 0x7488a5 : shirt, x, y + 0.45, z);
  box(0.24, 0.23, 0.23, i % 2 ? 0xe5ad7e : 0x9c6243, x, y + 0.77, z);
  box(0.3, 0.085, 0.29, i % 3 ? green : cream, x, y + 0.91, z);
  if (press) {
    box(0.31, 0.21, 0.23, ink, x, y + 0.64, z + 0.22);
    box(0.15, 0.15, 0.16, 0xa6bcc8, x, y + 0.64, z + 0.39);
  } else if (i % 4 === 0) {
    box(0.11, 0.47, 0.12, shirt, x + 0.22, y + 0.72, z, -0.35);
  }
}

const terrace: Model = (box) => {
  for (let row = 0; row < 5; row++) {
    const y = 0.32 + row * 0.35, z = 1.64 - row * 0.78;
    box(8.8, y, 0.82, row % 2 ? 0x718e78 : 0x547267, 0, y / 2, z);
    for (let seat = 0; seat < 19; seat++)
      if (seat !== 9 && (seat + row * 7) % 13 !== 0) fan(box, (seat - 9) * 0.46, y, z, seat + row * 7);
  }
  for (const x of [-3.9, 3.9]) brazilFlag(box, x, 3.0, -1.57, x < 0 ? 1 : -1);
};

const press: Model = (box) => {
  box(3.7, 0.27, 1.45, 0x928777, 0, 0.14, 0);
  for (let i = 0; i < 5; i++) fan(box, (i - 2) * 0.66, 0.28, -0.25 + i % 2 * 0.2, i, true);
  box(3.7, 0.17, 0.11, cream, 0, 0.63, 0.7);
};

function vehicle(box: Box, x: number, z: number, length: number, paint: number, bus = false) {
  const w = bus ? 1.76 : 1.22, h = bus ? 1.73 : 0.91, y = bus ? 1.11 : 0.70;
  box(w, h, length, paint, x, y, z);
  box(w * 0.88, 0.12, length * 0.89, cream, x, y + h / 2, z);
  for (const side of [-1, 1]) {
    for (const wheel of [-1, 1])
      box(0.28, 0.43, 0.46, ink, x + side * w * 0.48, 0.28, z + wheel * length * 0.31);
    for (let i = 0; i < (bus ? 7 : 2); i++)
      box(0.04, 0.36, bus ? 0.63 : 0.39, 0x507780, x + side * w / 2, y + h * 0.23, z + (i - (bus ? 3 : 0.5)) * (bus ? 0.77 : 0.48));
    box(0.21, 0.16, 0.09, cream, x + side * w * 0.36, y - h * 0.21, z + length / 2);
  }
  box(w * 0.82, 0.39, 0.08, 0x507780, x, y + h * 0.22, z + length / 2);
}

const parking: Model = (box) => {
  box(5.3, 0.05, 3.9, 0x967961, 0, 0.05, 0);
  for (const [i, x] of [-1.63, 0, 1.63].entries()) {
    vehicle(box, x, -0.93 + i % 2 * 0.38, 2.5, [yellow, 0xd76241, blue][i]);
    box(0.07, 0.035, 2.95, cream, x + 0.79, 0.085, -0.77);
    fan(box, x, 0.08, 1.61, i);
  }
};

const bus: Model = (box) => {
  box(2.6, 0.045, 6.1, 0x987151, 0, 0.026, 0);
  vehicle(box, 0, 0, 5.65, 0x178782, true);
};

const fans: Model = (box) => {
  box(3.4, 0.05, 2.7, 0xba8e60, 0, 0.036, 0);
  for (let i = 0; i < 16; i++)
    fan(box, (i % 4 - 1.5) * 0.78 + (i * 3 % 5) * 0.07, 0.08, (Math.floor(i / 4) - 1.5) * 0.59, i);
  brazilFlag(box, -1.48, 2.2, -0.92);
};

const fence: Model = (box) => {
  for (let i = 0; i < 15; i++) {
    const x = (i - 7) * 0.47;
    box(0.045, 1.72, 0.04, 0xb4b49c, x, 0.86, 0);
  }
  for (const y of [0.4, 0.82, 1.25, 1.7]) box(6.8, 0.045, 0.055, 0xb4b49c, 0, y, 0);
  for (const [i, x] of [-2.24, 0, 2.24].entries()) {
    box(1.8, 0.86, 0.08, [green, blue, 0xdb742d][i], x, 1.11, 0.08);
    for (let stripe = -1; stripe <= 1; stripe++)
      box(0.45, 0.14, 0.05, stripe ? cream : yellow, x + stripe * 0.52, 1.11, 0.13, 0.42);
  }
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

export const corners = [
  ['Arquibancadas', 326, 0x196e57], ['S do Senna', 383, 0x146b52],
  ['Curva do Sol', 416, 0xc77b20], ['Reta Oposta', 458, 0x285887],
  ['Descida do Lago', 515, 0x177e8a], ['Ferradura', 554, 0xa85131],
  ['Laranjinha', 576, 0xb55328], ['Pinheirinho', 608, 0x4c7543],
  ['Bico de Pato', 658, 0x957228], ['Mergulho', 706, 0x426da5],
  ['Junção', 768, 0x296c57], ['Subida dos Boxes', 818, 0x774f81], ['Café', 875, 0x804438],
] as const;

export function cornerRange(index: number) {
  const sample = corners[index][1];
  const lo = index ? Math.floor((corners[index - 1][1] + sample) / 2) + 1 : 302;
  const hi = index + 1 < corners.length ? Math.floor((sample + corners[index + 1][1]) / 2) : 899;
  return [lo, hi] as const;
}

const sponsors = ['CAFÉ VOLTA', 'IPÊ SODA', 'OFICINA JATOBÁ', 'RÁDIO REPRESA'];

export function cornerBoard(label: string, color: number, hero: boolean, variant: number, w: number) {
  const h = hero ? 2.65 : 1.5;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 88;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = new THREE.Color(color).getStyle();
  ctx.fillRect(0, 0, 256, 88);
  ctx.fillStyle = '#fbd752';
  ctx.fillRect(5, 5, 246, 5);
  ctx.fillRect(5, 78, 246, 5);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff1c5';
  ctx.font = 'bold 32px monospace';
  ctx.fillText(label.toLocaleUpperCase('pt-BR'), 128, 48, 241);
  ctx.fillStyle = '#fbd752';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(hero ? 'AYRTON SENNA' : sponsors[variant % sponsors.length], 128, 68, 238);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
  face.rotation.x = -Math.PI / 3;
  face.position.set(0, hero ? 0.94 : 0.72, 0);
  face.name = 'Painted corner sign';
  return face;
}

export function blossom(box: Box, variant: number, size = 1) {
  const colors = [[0xd7a330, 0xf9cc3b, 0xffe780], [0xbd5284, 0xe77eaa, 0xffb9cf], [0x70539a, 0x977ad2, 0xb6a0e7]][variant % 3];
  const limb: Box = (w, h, d, c, x, y, z, tilt) => box(w * size, h, d * size, c, x * size, y, z * size, tilt);
  limb(0.27, 2.05, 0.26, 0x775544, 0, 1.06, 0);
  for (let i = -1; i <= 1; i++) limb(0.13, 0.95, 0.14, 0x916749, i * 0.27, 1.72, 0, -i * 0.72);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.39996, r = i ? 0.29 + (i % 4) * 0.16 : 0;
    limb(0.59, 0.28 + i % 3 * 0.16, 0.56, colors[i % 3], Math.cos(a) * r, 2.23 + (i % 5) * 0.15, Math.sin(a) * r);
  }
  for (let i = 0; i < 12; i++) {
    const a = i * 2.39996, r = 0.51 + i % 4 * 0.15;
    limb(0.16, 0.018, 0.14, colors[i % 3], Math.cos(a) * r, 0.022, Math.sin(a) * r);
  }
}

const garden = (variant: number): Model => (box) => {
  box(3.55, 0.03, 1.67, 0xb68a64, 0, 0.025, 0);
  for (const x of [-1.23, 1.22]) blossom((w, h, d, color, bx, y, z, tilt) => box(w, h, d, color, bx + x, y, z, tilt), variant, 0.72);
  for (let i = 0; i < 15; i++)
    box(0.13, 0.1, 0.15, [0xf6d35b, 0xf690aa, 0xce9eef][(i + variant) % 3], (i - 7) * 0.22, 0.08, 0.76);
};

export const skyline: Model = (box) => {
  for (let i = 0; i < 31; i++) {
    const x = (i - 15) * 6.5, z = (i * 13 % 7) * 0.82;
    const h = 4.5 + i * 59 % 13;
    box(3.7 + i % 4 * 0.38, h, 3.6, [0x696775, 0x7d7380, 0x8a7780, 0x817f83][i % 4], x, h / 2, z);
    box(2.7, 0.65, 2.75, 0x9b8386, x, h + 0.22, z);
    for (let f = 1.53; f < h - 0.6; f += 1.96)
      for (const j of [-1, 0, 1]) box(0.45, 0.21, 0.07, j ? 0xc4a393 : 0xa98b88, x + j * 0.91, f, z + 1.81);
    if (i % 4 === 0) box(0.09, 2.1, 0.09, 0xa98b88, x, h + 1.39, z);
  }
};

export const interlagosSetPieces: { name: string; sample: number; side: number; radius: number; draw: Model; origin?: [number, number, number] }[] = [
  { name: 'Junção hillside', sample: 760, side: 1, radius: 9.5, draw: houses, origin: [45, 96, -Math.PI / 2] },
  { name: 'Senna tribute', sample: 378, side: 1, radius: 3.1, draw: helmet },
  { name: 'Senna terrace', sample: 392, side: 1, radius: 4.9, draw: terrace },
  { name: 'Senna photographers', sample: 385, side: 1, radius: 2.1, draw: press },
  { name: 'Lago marshal post', sample: 517, side: -1, radius: 2.35, draw: lookout },
  { name: 'Infield fence banners', sample: 605, side: 1, radius: 3.45, draw: fence },
  { name: 'Infield fan bus', sample: 600, side: 1, radius: 3.35, draw: bus },
  { name: 'Infield fan club', sample: 601, side: 1, radius: 2.25, draw: fans },
  { name: 'Infield supporters', sample: 610, side: 1, radius: 2.25, draw: fans },
  { name: 'Infield fan cars', sample: 608, side: 1, radius: 3.3, draw: parking },
  { name: 'Infield food stalls', sample: 600, side: 1, radius: 2.7, draw: foodCourt },
];

export const interlagosCornerDressing = corners.flatMap(([, sample], i) => [
    { name: 'Ipê and jacaranda beds', sample: sample + 7, side: i % 2 ? 1 : -1, radius: 2.05, draw: garden(i % 3) },
    ...(i > 1 && i !== 4 ? [{ name: 'Corner flaggers', sample: sample - 6, side: i % 2 ? -1 : 1, radius: 2.35, draw: lookout }] : []),
]);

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
