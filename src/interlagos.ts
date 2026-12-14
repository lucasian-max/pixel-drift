import * as THREE from 'three';

type Box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number, tilt?: number, yaw?: number) => void;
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
  const plots = [
    [-6.1, 2.9, 0.25], [-3.9, 3.5, 0.42], [-1.1, 2.9, 0.67], [1.15, 3.7, 0.37], [4.05, 3.55, 0.55], [6.1, 2.75, 0.44],
    [-6.2, 0.15, 1.23], [-3.6, -0.48, 1.71], [-1.65, 0.55, 1.57], [1.45, -0.25, 1.86], [3.75, 0.45, 1.42], [6.06, -0.08, 1.21],
    [-5.78, -3.05, 2.4], [-3.56, -3.65, 3.02], [-0.86, -2.85, 2.94], [1.39, -3.65, 3.2], [3.88, -2.69, 2.63], [6.07, -3.04, 2.22],
  ];
  for (const [i, [plotX, plotZ, floor]] of plots.entries()) {
      const x = plotX * (plotZ < -1 ? 0.92 : 1.28) + (plotZ < -1 ? 1.2 : 0);
      const z = plotZ + plotX * plotX * 0.048 + (i % 5 === 0 ? 0.85 : 0);
      const w = 1.1 + i * 7 % 6 * 0.15, d = 1.12 + i * 3 % 7 * 0.11;
      const storeys = [1, 2, 1, 3, 1, 2][(i * 5 + Math.floor(i / 6)) % 6];
      const h = 0.70 + storeys * 0.84, yaw = (i * 11 % 13 - 6) * 0.056;
      const c = Math.cos(yaw), s = Math.sin(yaw);
      const at: Box = (bw, bh, bd, color, dx, y, dz, tilt) =>
        box(bw, bh, bd, color, x + c * dx + s * dz, y, z - s * dx + c * dz, tilt, yaw);
      at(w + 0.29, floor, d + 0.52, [0xb28a71, 0x987661, 0x836a52][Math.floor(i / 6)], 0, floor / 2, 0);
      at(w, h, d, plaster[i % plaster.length], 0, floor + h / 2, 0);
      for (let level = 1; level < storeys; level++) {
        const y = floor + 0.7 + level * 0.84;
        at(w * 0.95, 0.1, 0.49, 0xcdae8d, 0, y - 0.4, d / 2 + 0.17);
        at(w * 0.94, 0.24, 0.07, 0x45766e, 0, y - 0.24, d / 2 + 0.39);
        at(w * 0.48, 0.43, 0.06, ink, 0, y, d / 2 + 0.032);
      }
      for (const side of [-1, 1]) {
        for (let tile = 0; tile < 5; tile++)
          at(w * 0.56, 0.14, d / 5 + 0.046, [0xa4432b, 0xba5437, 0xcd6845][(tile + i) % 3],
            side * w * 0.26, floor + h + 0.13 + (i % 3 === 1 ? side * 0.06 : 0), (tile - 2) * d / 5,
            i % 3 === 0 ? 0 : i % 3 === 1 ? 0.18 : -side * 0.39);
        at(0.26, 0.34, 0.07, ink, side * w * 0.3, floor + h - 0.45, d / 2 + 0.035);
        at(0.34, 0.07, 0.13, cream, side * w * 0.3, floor + h - 0.65, d / 2 + 0.055);
      }
      at(0.36, 0.75, 0.065, 0x4b6b63, 0, floor + 0.38, d / 2 + 0.032);
      if (i % 3 === 0) {
        at(0.56, 0.42, 0.56, 0x326997, 0.06, floor + h + 0.42, -0.27);
        at(0.61, 0.09, 0.61, 0x5995bd, 0.06, floor + h + 0.66, -0.27);
      } else if (i % 3 === 1) {
        at(0.05, 0.27, 0.05, ink, 0.35, floor + h + 0.29, -0.34);
        at(0.34, 0.08, 0.3, 0xb7b8ab, 0.35, floor + h + 0.44, -0.34, -0.58);
      }
      if (i % 2 === 0 || i === 11) {
        const front = d / 2 + 0.38;
        for (const dx of [-0.77, 0.77]) at(0.07, 0.9, 0.07, ink, dx, floor + 0.45, front);
        at(1.54, 0.031, 0.03, cream, 0, floor + 0.89, front);
        for (let j = 0; j < 4; j++)
          at(0.23, 0.28 + j % 2 * 0.1, 0.045, plaster[(i + j + 2) % plaster.length],
            (j - 1.5) * 0.30, floor + 0.74, front + 0.01, (j - 1.5) * 0.07);
      }
  }
  for (const [x, z, y, w, yaw] of [[-4.53, 1.31, 0.52, 5.8, -0.14], [2.33, 1.78, 0.52, 7.72, 0.11],
    [-4.19, -1.77, 1.36, 6.1, 0.18], [3.22, -1.47, 1.42, 6.8, -0.14]]) {
    box(w, y, 0.54, 0xb09170, x, y / 2, z, 0, yaw);
    box(w, 0.07, 0.56, 0xe5b585, x, y + 0.025, z, 0, yaw);
  }
  for (const [x, z, y] of [[-2.44, 0.95, 0.5], [2.5, 1.65, 0.54], [-2.13, -1.99, 1.48], [0.39, -1.29, 1.43]])
    for (let step = 0; step < 6; step++)
      box(0.52, y + (step + 1) * 0.15, 0.29, step % 2 ? 0xc49d79 : 0xd0a882,
        x + step * 0.035, (y + (step + 1) * 0.15) / 2, z - step * 0.255);
  for (const [i, [x, y, z]] of [[-5.1, 0.54, 1.42], [-0.04, 0.53, 1.59], [5.51, 0.54, 1.47],
    [4.2, 1.44, -1.57], [-3.43, 1.38, -1.89], [0.3, 0, 4.53], [2.48, 0, 4.38]].entries())
    fan(box, x, y, z, i + 1);
  for (const [x, z] of [[-3.51, 4.7], [5.59, 4.34]]) {
    box(0.34, 0.23, 0.52, 0xa76a47, x, 0.22, z);
    box(0.23, 0.24, 0.22, 0xd79761, x, 0.36, z + 0.29);
    for (const side of [-1, 1]) box(0.08, 0.17, 0.39, 0x805332, x + side * 0.105, 0.09, z);
    box(0.07, 0.24, 0.07, 0x805332, x, 0.34, z - 0.31, 0.44);
  }
  for (const [x, z, color] of [[-4.45, 5.02, 0x138576], [3.44, 4.85, 0x367784]]) {
    box(4.65, 0.67, 0.29, color, x, 0.34, z);
    for (let i = 0; i < 9; i++)
      box(0.55, 0.24, 0.06, i % 3 ? cream : yellow, x + (i - 4) * 0.47, 0.36, z + 0.16, i % 2 ? -0.49 : 0.49);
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

export const terrace: Model = (box) => {
  for (let row = 0; row < 4; row++) {
    const y = 0.24 + row * 0.29, z = 0.69 - row * 0.46;
    box(2.5, y, 0.46, row % 2 ? 0x718e78 : 0x547267, 0, y / 2, z);
    const crowd: Box = (w, h, d, color, x, localY, z, tilt, yaw) =>
      box(w * 0.62, h * 0.62, d * 0.62, color, x, y + localY * 0.62, z, tilt, yaw);
    for (let seat = 0; seat < 9; seat++)
      fan(crowd, (seat - 4) * 0.26, 0, z + (seat % 3 - 1) * 0.035, seat * 11 + row * 7);
  }
  brazilFlag((w, h, d, color, x, y, z) => box(w * 0.63, h * 0.63, d, color, x * 0.63, 1.1 + y * 0.63, z),
    -0.65, 0.88, -0.85);
  for (const [i, x] of [-0.88, 0, 0.88].entries()) {
    box(0.85, 0.32, 0.10, [green, blue, yellow][i], x, 0.30, 0.94);
    box(0.36, 0.13, 0.05, i === 2 ? green : cream, x, 0.32, 1.00, 0.19);
  }
};

export const juncaoHouse = (variant: number): Model => (box) => {
  const walls = [0x76bdac, 0xecb16d, 0xe094a5, 0x8fb7d6, 0xf2d786];
  const h = [1.31, 1.58, 1.17][variant % 3], paint = walls[variant % walls.length];
  box(1.78, 0.22, 1.48, 0xa27c61, 0, 0.11, 0);
  box(1.58, h, 1.22, paint, 0, 0.22 + h / 2, 0);
  for (const side of [-1, 1]) {
    for (let tile = 0; tile < 4; tile++)
      box(0.91, 0.13, 0.37, (tile + variant) % 2 ? 0xae4c35 : 0xce6745,
        side * 0.41, h + 0.34, (tile - 1.5) * 0.33, -side * 0.22);
    box(0.31, 0.33, 0.07, ink, side * 0.51, h - 0.12, 0.63);
    box(0.39, 0.075, 0.14, cream, side * 0.51, h - 0.29, 0.65);
  }
  box(0.35, 0.81, 0.07, 0x3c6760, 0, 0.62, 0.63);
  box(0.66, 0.16, 0.28, 0xc9a383, 0, 0.08, 0.78);
  if (variant % 3 === 0) {
    box(0.53, 0.31, 0.51, 0x326997, 0, h + 0.57, -0.24);
    box(0.57, 0.075, 0.55, 0x5995bd, 0, h + 0.75, -0.24);
  } else {
    box(1.14, 0.045, 0.04, cream, 0, 1.12, 0.80);
    for (let j = 0; j < 3; j++)
      box(0.21, 0.23 + j % 2 * 0.09, 0.05, walls[(variant + j + 1) % walls.length],
        (j - 1) * 0.31, 1, 0.81, (j - 1) * 0.14);
  }
  if (variant % 4 === 1) {
    for (let j = 0; j < 4; j++)
      box(0.15, 0.16, 0.06, j % 2 ? green : cream, -0.61 + j * 0.15, 0.46, 0.65, 0.43);
  } else {
    crowdAtDoor(box, variant);
  }
};

function crowdAtDoor(box: Box, variant: number) {
  fan((w, h, d, color, x, y, z, tilt) =>
    box(w * 0.69, h * 0.69, d * 0.69, color, x, y * 0.69, z, tilt), 0.53, 0, 0.91, variant);
}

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

export const chaseMarkerSites = [
  [[74.58, 10.8, 1], [68.87, -9.27, 3], [64.31, -26.28, 3], [87.6, 23.01, 1]], // Arquibancadas
  [[66.76, 45.63, 1], [88.33, 27.38, 0], [53.12, 44.05, 1], [85.2, 28.27, 1], [59.76, 42.83, 1]], // Senna
  [[30.22, 44.23, 1], [42.99, 65.82, 1], [30.5, 31.97, 1]], // Curva do Sol
  [[11.74, 20.29, 1], [-2.33, 0.54, 1], [28.41, 28.35, 1], [-0.46, -11.71, 1], [11.29, 4.3, 1]], // Reta Oposta
  [[-39.96, -15.42, 1], [-16.32, -18.2, 1]], // Descida do Lago
  [[-50.16, 1.17, 1], [-52.0, 9.35, 1], [-43.37, -2.53, 1]], // Ferradura
  [[-55.5, 17.75, 1], [-41.98, 12.51, 1]], // Laranjinha
  [[-39.54, 31.72, 1], [-35.36, 51.61, 1]], // Pinheirinho
  [[-44.55, 66.37, 1], [-47.07, 70.01, 2], [-39.22, 60.86, 1]], // Bico de Pato
  [[-19.08, 63.72, 2], [-5.22, 66.01, 1], [17.97, 71.34, 1], [-20.65, 65.57, 1]], // Mergulho
  [], // Junção
  [[-31.69, 101.9, 1], [-12.73, 108.13, 1], [-48.36, 92.83, 1], [-0.47, 109.68, 1]], // Subida dos Boxes
  [[-64.13, 51.49, 1], [-69.72, 93.73, 1], [-61.25, 66.65, 3], [-64.6, 48.08, 1]], // Café
] as const;

export const chaseMarkerRadius = [1.69, 0.99, 0.79, 0.61] as const;

export const chaseMarker = (style: number, variant: number): Model => {
  if (style === 0) return terrace;
  return (box) => {
    const [w, h, d] = style === 1 ? [1.68, 1.2, 0.9]
      : style === 2 ? [1.36, 0.86, 0.64] : [1.06, 0.56, 0.46];
    const color = corners[variant][2];
    box(w, h * 0.19, d, 0xa18d70, 0, h * 0.095, 0);
    for (const side of [-1, 1]) {
      box(w * 0.06, h * 0.53, d * 0.17, ink, side * w * 0.38, h * 0.37, -d * 0.09);
    }
    box(w * 0.97, h * 0.44, d * 0.14, color, 0, h * 0.65, -d * 0.08, -0.22);
    const stripe = variant % 2 ? yellow : cream;
    for (const side of [-1, 1]) {
      box(w * 0.19, h * 0.23, d * 0.055, stripe, side * w * 0.29, h * 0.66, d * 0.02, side * 0.48);
    }
    box(w * 0.21, h * 0.23, d * 0.065, variant === 1 ? yellow : stripe, 0, h * 0.66, d * 0.02, Math.PI / 4);
    if (variant === 1)
      box(w * 0.1, h * 0.13, d * 0.07, blue, 0, h * 0.66, d * 0.055);
    if (style === 1) {
      const supporter: Box = (bw, bh, bd, tint, x, y, z, tilt, yaw) =>
        box(bw * 0.78, bh * 0.78, bd * 0.78, tint, x, y * 0.86, z, tilt, yaw);
      fan(supporter, -w * 0.32, 0.18, d * 0.23, variant + 1);
      if (variant === 1) fan(supporter, w * 0.25, 0.18, d * 0.23, 4);
    }
  };
};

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
    if (i % 4 === 0) box(0.09, 2.1, 0.09, 0xa98b88, x, h + 1.39, z);
  }
};

export const interlagosSetPieces: { name: string; sample: number; side: number; radius: number; draw: Model; origin?: [number, number, number] }[] = [
  { name: 'Junção hillside', sample: 760, side: 1, radius: 9.5, draw: houses, origin: [45, 105, -1.36] },
  { name: 'Senna tribute', sample: 378, side: 1, radius: 3.1, draw: helmet },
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

export function buildInterlagosModel(name: string, draw: Model, geometry: THREE.BufferGeometry, material: THREE.MeshBasicMaterial) {
  const boxes: { matrix: THREE.Matrix4; color: number }[] = [];
  const prop = new THREE.Object3D();
  draw((w, h, d, color, x, y, z, tilt = 0, yaw = 0) => {
    prop.position.set(x, y, z);
    prop.rotation.set(0, yaw, tilt, 'YXZ');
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

export function bakeInterlagosChunks(boxes: { matrix: THREE.Matrix4; color: number }[]) {
  const chunks = new Map<string, typeof boxes>();
  for (const box of boxes) {
    const e = box.matrix.elements;
    const key = `${Math.floor(e[12] / 23)}:${Math.floor(e[14] / 23)}`;
    const chunk = chunks.get(key);
    if (chunk) chunk.push(box); else chunks.set(key, [box]);
  }
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const vertices = cube.attributes.position;
  const faces = cube.index!;
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const color = new THREE.Color();
  const point = new THREE.Vector3();
  const group = new THREE.Group();
  group.name = 'Interlagos furniture chunks';
  for (const chunk of chunks.values()) {
    const positions = [], colors = [], indices = [];
    for (const { matrix, color: hex } of chunk) {
      color.setHex(hex);
      const e = matrix.elements;
      const groundBox = e[13] <= (Math.abs(e[1]) + Math.abs(e[5]) + Math.abs(e[9])) / 2 + 0.001;
      for (let i = 0; i < 6; i++) {
        if (groundBox && i === 3) continue;
        const base = positions.length / 3;
        for (let j = 0; j < 4; j++) {
          point.fromBufferAttribute(vertices, i * 4 + j).applyMatrix4(matrix);
          positions.push(point.x, point.y, point.z);
          colors.push(color.r, color.g, color.b);
        }
        for (let j = 0; j < 6; j++) indices.push(base + faces.getX(i * 6 + j) - i * 4);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    group.add(new THREE.Mesh(geometry, material));
  }
  cube.dispose();
  return group;
}

export const interlagosBoat = boat;
