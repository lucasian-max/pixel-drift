const terrain = {
  coast: {
    shades: ['#355e46', '#426a45', '#588151', '#72935b', '#889e60'],
    flecks: ['#aeb777', '#688454', '#2d5743'],
    wear: '#a38b62', stripe: '#e0b95f',
  },
  alpine: {
    shades: ['#aabfce', '#bcced9', '#d0dfe5', '#e1e9ec', '#f1f3ef'],
    flecks: ['#fafaf3', '#bacbd7', '#8daabc'],
    wear: '#b9d3e0', stripe: '#85b8d6',
  },
  sakura: {
    shades: ['#244938', '#2c553f', '#386348', '#497251', '#65805b'],
    flecks: ['#edb6c1', '#b97d8f', '#829767'],
    wear: '#a08281', stripe: '#dfa3ac',
  },
  mesa: {
    shades: ['#a5784d', '#b88b55', '#c99b63', '#d5ae75', '#e0be86'],
    flecks: ['#edcea0', '#a4694d', '#855d40'],
    wear: '#c49a62', stripe: '#e2b46f',
  },
  interlagos: {
    shades: ['#354d2e', '#466136', '#587343', '#71844e', '#8b9256'],
    flecks: ['#c38b55', '#a6a766', '#426037'],
    wear: '#ab7858', stripe: '#e6ce70',
  },
};

export type SceneryBiome = keyof typeof terrain;
export const sceneryStyle = (id: string) => Object.hasOwn(terrain, id) ? terrain[id as SceneryBiome] : undefined;

function hash(x: number, z: number, seed: number): number {
  let n = Math.imul(x ^ seed, 374761393) + Math.imul(z, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function field(x: number, z: number, seed: number): number {
  const i = Math.floor(x), j = Math.floor(z);
  const u = x - i, v = z - j;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const lo = hash(i, j, seed) * (1 - a) + hash(i + 1, j, seed) * a;
  const hi = hash(i, j + 1, seed) * (1 - a) + hash(i + 1, j + 1, seed) * a;
  return lo * (1 - b) + hi * b;
}

export function paintTerrain(ctx: CanvasRenderingContext2D, size: number, ppu: number, biome: string) {
  const style = sceneryStyle(biome);
  if (!style) return;
  const step = Math.ceil(Math.max(size / 190, ppu));
  const rows = Math.ceil(size / step);
  const aspect = biome === 'mesa' ? [0.8, 1.8] : biome === 'alpine' ? [0.76, 1.45] : [1, 1];
  ctx.save();
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < rows; i++) {
      const x = i * step, z = j * step;
      const wx = (x - size / 2) / ppu, wz = (z - size / 2) / ppu;
      const broad = field((wx + wz * 0.28) * aspect[0] / 11, wz * aspect[1] / 11, 29);
      const detail = field(wx / 2.3, wz / 2.3, 71);
      const tone = Math.min(4, Math.floor((broad * 0.77 + detail * 0.23) * 5));
      ctx.fillStyle = style.shades[tone];
      ctx.fillRect(x, z, step, step);
      const grain = hash(i, j, 109);
      if (detail < 0.32 || grain > 0.58) continue;
      ctx.fillStyle = style.flecks[grain < 0.18 ? 0 : grain < 0.41 ? 1 : 2];
      const gx = x + Math.floor(hash(i, j, 31) * (step - 3));
      const gz = z + Math.floor(hash(i, j, 59) * (step - 3));
      const span = Math.max(2, Math.round(ppu * (biome === 'mesa' || biome === 'alpine' ? 0.44 : 0.22)));
      ctx.fillRect(gx, gz, span, 2);
      if (grain < 0.18) ctx.fillRect(gx + span - 1, gz - 2, 2, 2);
    }
  }
  ctx.restore();
}

type Box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number) => void;

export const sceneryDimensions: Record<SceneryBiome, { r: number; h: number }> = {
  coast: { r: 3.05, h: 2.9 },
  alpine: { r: 2.65, h: 3.15 },
  sakura: { r: 2.75, h: 2.45 },
  mesa: { r: 2.7, h: 3.3 },
  interlagos: { r: 3.25, h: 3.15 },
};

export function sceneryExists(id: string): id is SceneryBiome {
  return Object.hasOwn(terrain, id);
}

export function drawScenery(biome: SceneryBiome, box: Box, variant: number) {
  const put = (color: number, x: number, z: number, w: number, d: number, h: number, floor = 0) =>
    box(w, h, d, color, x, floor + h / 2, z);

  switch (biome) {
    case 'coast': {
      const timber = 0x614934, plank = 0xb88c5a, blue = 0x396d76, cream = 0xe4d2a1, rust = 0xac6046;
      put(timber, 0, 0, 5, 2.8, 0.22);
      for (let k = -4; k <= 4; k++) put(plank, k * 0.54, 0, 0.48, 2.7, 0.06, 0.22);
      put(plank, 0, 0.35, 3.3, 1.75, 1.74, 0.28);
      put(blue, 0, 1.25, 0.85, 0.12, 1.32, 0.28);
      for (const x of [-1.12, 1.12]) {
        put(timber, x, -0.55, 0.64, 0.14, 0.59, 1.04);
        put(cream, x, -0.63, 0.51, 0.06, 0.07, 1.08);
      }
      const roof = variant % 2 ? rust : blue;
      for (let i = 0; i < 4; i++) put(roof, 0, 0.35, 3.74, 2.18 - 0.45 * i, 0.17, 2.02 + i * 0.17);
      put(timber, -2.08, -0.63, 0.68, 0.63, 0.58, 0.28);
      put(cream, -2.08, -0.63, 0.68, 0.63, 0.12, 0.85);
      put(rust, 2.06, -0.75, 0.65, 0.64, 0.41, 0.28);
      put(timber, 2.06, -0.75, 0.77, 0.75, 0.12, 0.68);
      for (let i = 0; i < 5; i++) {
        put(0x829556, -2.38 + i * 0.24, 1.22, 0.09, 0.1, 0.35 + i % 3 * 0.12, 0.28);
      }
      break;
    }
    case 'alpine': {
      const stone = 0x556774, wood = 0x744e3d, roof = 0x354c66, snow = 0xf4f7f6, red = 0xd2654c;
      put(stone, 0, 0, 3.7, 2.85, 0.34);
      put(wood, 0, 0, 3.2, 2.38, 1.64, 0.34);
      put(roof, -0.72, -1.2, 0.69, 0.12, 1.24, 0.34);
      put(0xffca78, 0.64, -1.2, 0.62, 0.12, 0.48, 1.13);
      put(wood, 0.64, -1.28, 0.09, 0.08, 0.48, 1.13);
      for (let i = 0; i < 5; i++) {
        const w = 3.83 - i * 0.68, y = 1.98 + i * 0.17;
        put(roof, 0, 0, w, 2.91, 0.17, y);
        put(snow, 0, 0.015, w, 2.93, 0.08, y + 0.13);
      }
      put(stone, 0.92, 0.44, 0.44, 0.46, 0.62, 2.42);
      put(snow, 0.92, 0.44, 0.5, 0.51, 0.10, 3.04);
      for (const x of [-2.0, 2.0]) {
        put(red, x, 0.4, 0.15, 0.15, 1.36);
        put(snow, x, 0.4, 0.16, 0.16, 0.23, 0.91);
      }
      put(0x435e54, 1.65, -1.32, 0.58, 0.56, 0.52, 0.34);
      put(0xa2bac4, 1.65, -1.32, 0.43, 0.41, 0.16, 0.78);
      break;
    }
    case 'sakura': {
      const gravel = 0xafaa91, stone = 0x6c7871, wood = 0x754838, red = 0xb75042, ink = 0x344f4f;
      put(stone, 0, 0, 4.55, 2.75, 0.13);
      put(gravel, 0, 0, 4.38, 2.59, 0.08, 0.13);
      for (const x of [-1.55, 1.55]) for (const z of [-0.82, 0.82]) {
        put(wood, x, z, 0.2, 0.2, 1.49, 0.21);
        put(red, x, z, 0.26, 0.26, 0.13, 1.39);
      }
      put(wood, 0, 0.68, 2.35, 0.48, 0.2, 0.57);
      for (const x of [-0.84, 0.84]) put(wood, x, 0.68, 0.18, 0.32, 0.38, 0.21);
      put(red, 0, 0, 3.62, 1.95, 0.2, 1.51);
      for (let i = 0; i < 4; i++) put(ink, 0, 0, 4.16 - 0.16 * i, 2.4 - 0.53 * i, 0.15, 1.68 + 0.15 * i);
      put(red, 0, 0, 3.77, 0.2, 0.12, 2.28);
      for (const x of [-2.03, 2.03]) put(red, x, 0, 0.22, 0.49, 0.12, 1.83);
      for (const x of [-1.36, 1.36]) {
        put(0x44674a, x, -1.02, 0.72, 0.43, 0.4, 0.21);
        put(0xd591a8, x + 0.11, -1.1, 0.23, 0.18, 0.1, 0.57);
      }
      break;
    }
    case 'mesa': {
      const strata = [0x98563d, 0xc07951, 0xe1a470, 0xaa5c40, 0xd88e5e, 0xefb47c];
      put(0xa8754d, 0, 0, 4.4, 2.65, 0.17);
      for (const [x, z, scale] of [[-0.7, 0.16, 1], [1.05, -0.24, 0.69], [1.51, 0.75, 0.35]]) {
        let y = 0.17;
        for (let i = 0; i < strata.length; i++) {
          const w = (1.87 - i * 0.24) * scale, h = (i % 3 === 0 ? 0.66 : 0.38) * scale;
          put(strata[i], x + i * (variant % 2 ? -0.046 : 0.046), z - i * 0.036, w, w * 0.82, h, y);
          y += h;
        }
      }
      put(0x956b44, -1.73, -0.63, 0.56, 0.52, 0.24, 0.17);
      put(0xcf985d, -1.73, -0.63, 0.43, 0.40, 0.07, 0.40);
      put(0x576849, -1.53, 0.79, 0.18, 0.17, 0.61, 0.17);
      put(0x6b7a51, -1.67, 0.79, 0.15, 0.13, 0.18, 0.42);
      put(0x576849, -1.72, 0.79, 0.12, 0.12, 0.16, 0.55);
      break;
    }
    case 'interlagos': {
      const concrete = 0x9d977c, shade = 0x555f59, green = 0x287050, yellow = 0xe3bc51, cream = 0xe6debc;
      put(shade, 0, 0, 5.5, 2.86, 0.24);
      for (let i = 0; i < 4; i++) {
        const y = 0.24 + i * 0.23, z = -0.98 + i * 0.64;
        put(concrete, 0, z, 5.2, 0.66, y + 0.23);
        for (let k = -5; k <= 5; k++) {
          if (k === 0) continue;
          put((k + i + variant) % 3 ? green : yellow, k * 0.43, z + 0.11, 0.31, 0.33, 0.23, y + 0.23);
        }
      }
      for (const x of [-2.38, 2.38]) put(shade, x, 1.04, 0.19, 0.19, 2.7, 0.24);
      put(green, 0, 0.73, 5.44, 1.61, 0.16, 2.94);
      put(yellow, 0, -0.08, 5.45, 0.12, 0.17, 2.91);
      put(cream, 0, 1.45, 5.44, 0.12, 0.08, 3.02);
      for (const x of [-2.42, 2.42]) {
        put(0x7d5e45, x, -1.2, 0.14, 0.14, 0.73);
        put(0x627e49, x, -1.2, 0.53, 0.42, 0.31, 0.65);
        put(0x83944e, x, -1.2, 0.32, 0.32, 0.23, 0.86);
      }
      break;
    }
  }
}
