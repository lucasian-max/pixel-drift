import { Group, type Object3D } from 'three';

type Box = (g: Group, w: number, h: number, d: number, color: number, x: number, y: number, z: number) => Object3D;
type Clear = (x: number, z: number, radius: number) => boolean;

const ink = 0x263c40, wood = 0x6e3c35, red = 0xb94340, cream = 0xffe5b3;
const gold = 0xcd9250, stone = 0x77847e;
const pink = [0xd66d9c, 0xf79fbb, 0xffcad8, 0xffe4e6];
const green = [0x376447, 0x54885a, 0x86a770];

export function dressSakuraCircuit(root: Group, box: Box, clear: Clear, lake: { x: number; z: number }) {
  const districts = new Group();
  districts.name = 'sakura-districts';
  root.add(districts);
  const district = (name: string, x: number, z: number, yaw = 0) => {
    const g = new Group();
    g.name = name;
    g.position.set(x, 0, z);
    g.rotation.y = yaw;
    districts.add(g);
    return g;
  };
  const post = (g: Group, x: number, z: number, y: number, color = wood) =>
    box(g, 0.16, y, 0.16, color, x, y / 2, z);
  const lantern = (g: Group, x: number, y: number, z: number, color: number) => {
    box(g, 0.46, 0.56, 0.46, color, x, y, z);
    box(g, 0.49, 0.22, 0.49, cream, x, y, z);
    for (const dy of [-0.31, 0.31]) box(g, 0.34, 0.09, 0.34, ink, x, y + dy, z);
  };
  const roof = (g: Group, x: number, y: number, z: number, w: number, d: number) => {
    for (let i = 0; i < 4; i++) {
      box(g, w - i * 0.22, 0.16, d * (1 - i * 0.22), ink, x, y + i * 0.15, z);
    }
    for (const end of [-1, 1]) box(g, 0.34, 0.36, 0.22, red, x + end * (w / 2 - 0.32), y + 0.51, z);
  };

  // High, stepped blossom crowns frame the torii approach; only the crowns reach toward the road.
  for (const [i, [x, z, lean]] of [[22, 34, -1], [29, 37, -1], [30, 19, 1], [36, 24, 1]].entries()) {
    if (!clear(x, z, 0.9)) continue;
    const g = district('Torii approach · cherry crown', x, z, -0.35);
    box(g, 0.51, 5.5, 0.58, wood, 0, 2.75, 0).rotation.z = -lean * 0.09;
    box(g, 0.48, 3.7, 0.44, wood, 0.8, 4.5, lean * 0.8).rotation.x = lean * 0.67;
    for (let k = 0; k < 8; k++) {
      const wing = (k % 4) - 1.5;
      const rear = k < 4 ? 0 : 1;
      const px = wing * 1.44 + (i % 2) * 0.42;
      const pz = lean * (0.7 + rear * 2.55 + (k % 2) * 0.58);
      const py = 5.65 + (k % 3) * 0.43 - rear * 0.27;
      box(g, 2.45, 0.86, 2.35, pink[0], px, py, pz);
      box(g, 2.26, 0.86, 2.12, pink[1 + k % 2], px - 0.13, py + 0.63, pz);
      box(g, 1.52, 0.34, 1.44, pink[2 + k % 2], px - 0.31, py + 1.14, pz - 0.2);
    }
  }

  // The west hairpin is a hanami market: awnings, dango trays, and hanging paper lanterns.
  for (const [i, [x, z, yaw]] of [[-55, 30, 2.7], [-60, 25, -2.3], [-61, 19, -1.8], [-78, 26, 1.5]].entries()) {
    if (!clear(x, z, 2.3)) continue;
    const g = district('Hanami market · dango stall', x, z, yaw);
    box(g, 3.55, 0.18, 2.35, stone, 0, 0.09, 0);
    box(g, 3.1, 0.73, 0.86, wood, 0, 0.54, 0.46);
    box(g, 3.24, 0.12, 1.01, gold, 0, 0.96, 0.46);
    for (const px of [-1.42, 1.42]) for (const pz of [-0.75, 0.7]) post(g, px, pz, 2.33);
    for (let k = -4; k <= 4; k++) {
      const stripe = (k + 4) % 2 === 0 ? (i % 2 ? red : pink[0]) : cream;
      box(g, 0.40, 0.13, 2.11, stripe, k * 0.40, 2.43, 0);
      box(g, 0.39, 0.28, 0.10, stripe, k * 0.40, 2.28 - Math.abs(k % 2) * 0.07, 1.02);
    }
    for (const px of [-0.83, 0, 0.83]) {
      box(g, 0.54, 0.06, 0.47, ink, px, 1.055, 0.46);
      for (let k = 0; k < 3; k++) {
        box(g, 0.13, 0.13, 0.18, [green[2], cream, pink[1]][k], px + (k - 1) * 0.145, 1.16, 0.47);
      }
    }
    lantern(g, -1.58, 1.96, 0.91, red);
    lantern(g, 1.58, 1.96, 0.91, red);
  }

  // Bamboo and a woven screen lead out of the east esses.
  for (const [i, [x, z]] of [[49, 5], [50, 1], [50, -3], [50, -7], [50, -11], [49, -15],
    [54, 3], [54, -2], [54, -7], [53, -12]].entries()) {
    if (!clear(x, z, 1.8)) continue;
    const g = district('Bamboo walk · segmented culms', x, z);
    for (let k = 0; k < 6; k++) {
      const dx = ((k * 13 + i * 3) % 11 - 5) * 0.185;
      const dz = ((k * 7 + i * 5) % 13 - 6) * 0.165;
      const height = 3.4 + ((k * 9 + i * 7) % 19) * 0.16;
      post(g, dx, dz, height, green[(k + i) % green.length]);
      for (let y = 0.65; y < height - 0.2; y += 0.78) box(g, 0.205, 0.055, 0.205, green[0], dx, y, dz);
      for (const side of [-1, 1]) {
        box(g, 0.86, 0.10, 0.42, green[(k + i + 1) % green.length],
          dx + side * 0.36, height - (side + 1) * 0.23, dz).rotation.z = -side * 0.42;
      }
    }
    if (i < 6) {
      for (const pz of [-1.5, 1.5]) post(g, -0.9, pz, 1.15);
      for (const y of [0.36, 0.67, 0.98]) box(g, 0.10, 0.09, 3, gold, -0.9, y, 0);
      for (let k = -4; k <= 4; k++) box(g, 0.10, 0.8, 0.045, green[2], -0.9, 0.67, 0.32 * k);
    }
  }

  for (const [x, z, yaw] of [[84, 32, -1.8], [84, 19, -1.1], [65, 48, Math.PI], [57, 24, 0.3]]) {
    if (!clear(x, z, 2.35)) continue;
    const g = district('Pagoda court · bronze bell', x, z, yaw);
    box(g, 3.7, 0.18, 2.75, stone, 0, 0.09, 0);
    for (const px of [-1.4, 1.4]) for (const pz of [-0.88, 0.88]) post(g, px, pz, 3.0, red);
    roof(g, 0, 3.0, 0, 3.85, 2.65);
    box(g, 0.15, 0.48, 0.15, gold, 0, 2.69, 0);
    box(g, 0.73, 1.10, 0.71, green[0], 0, 1.93, 0);
    box(g, 0.97, 0.21, 0.91, gold, 0, 1.42, 0);
    box(g, 1.09, 0.10, 1.02, ink, 0, 1.31, 0);
    box(g, 0.19, 0.19, 1.24, wood, 0.74, 1.66, 0.42).rotation.z = 0.11;
    for (const px of [-1.47, 1.47]) {
      box(g, 0.59, 0.22, 0.58, stone, px, 0.20, 1.29);
      box(g, 0.23, 0.56, 0.24, stone, px, 0.59, 1.29);
      lantern(g, px, 1.04, 1.29, stone);
      box(g, 0.61, 0.13, 0.60, stone, px, 1.42, 1.29);
    }
    break;
  }

  for (const [x, z, yaw] of [[47, -32, 0.6], [46, -30, 0.5], [28, -36, -0.45]]) {
    if (!clear(x, z, 2.9)) continue;
    const g = district('Pond bank · tea house', x, z, yaw);
    box(g, 4.75, 0.24, 2.95, stone, 0, 0.12, 0);
    box(g, 4.28, 2.02, 2.27, cream, 0, 1.25, -0.17);
    box(g, 4.60, 0.13, 0.67, wood, 0, 0.31, 1.10);
    roof(g, 0, 2.43, 0, 4.8, 3.04);
    box(g, 1.0, 1.71, 0.08, wood, 0, 1.15, 1.0);
    box(g, 1.12, 0.61, 0.13, red, 0, 1.97, 1.10);
    box(g, 0.045, 0.40, 0.035, cream, 0, 1.88, 1.18);
    for (const px of [-1.41, 1.41]) {
      box(g, 1.11, 0.90, 0.10, wood, px, 1.40, 0.99);
      box(g, 0.95, 0.74, 0.11, gold, px, 1.40, 1.01);
      box(g, 0.97, 0.067, 0.05, wood, px, 1.40, 1.09);
      for (const dx of [-0.23, 0, 0.23]) box(g, 0.052, 0.78, 0.055, wood, px + dx, 1.40, 1.09);
    }
    break;
  }

  // Koi and water lilies break up the water surface under the existing arched bridge.
  const pond = district('Koi pond · fish and lilies', lake.x, lake.z);
  for (const [i, [x, z, yaw]] of [[-3.2, 1.5, 0.65], [0.6, 3.3, -0.5], [2.4, -2.4, 1.9],
    [-2.4, -3.3, 0.9], [5.15, 1.85, -1.42], [-5.2, -1.9, 2.6]].entries()) {
    const fish = new Group();
    fish.position.set(x, 0.024, z);
    fish.rotation.y = yaw;
    pond.add(fish);
    box(fish, 0.40, 0.028, 0.80, cream, 0, 0, 0);
    box(fish, 0.32, 0.029, 0.27, i % 2 ? red : gold, 0.035, 0.004, 0.13);
    box(fish, 0.52, 0.029, 0.18, i % 2 ? red : gold, 0, 0, -0.42);
    box(fish, 0.58, 0.019, 0.07, 0x80b7b2, 0, 0, 0.60);
  }
  for (const [i, [x, z]] of [[-5.1, 0.8], [-4.1, 1.75], [-2.9, 2.45], [4.1, -1.45], [5.2, -0.45], [2.9, -2.2]].entries()) {
    box(pond, 0.94, 0.046, 0.62, green[0], x, 0.038, z);
    box(pond, 0.58, 0.045, 0.94, green[1], x + 0.08, 0.043, z + 0.07);
    if (i % 2 === 0) {
      box(pond, 0.34, 0.13, 0.25, pink[1], x, 0.115, z);
      box(pond, 0.17, 0.11, 0.16, cream, x - 0.04, 0.20, z + 0.04);
    }
  }
}
