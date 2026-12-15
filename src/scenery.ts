import * as THREE from 'three';

const terrain = {
  coast: {
    shades: ['#355e46', '#426a45', '#588151', '#72935b', '#889e60'],
    flecks: ['#aeb777', '#688454', '#2d5743'],
    wear: '#9bbfc1', stripe: '#e0b95f', verge: '#bc9a6b', vergeDash: 5.7,
  },
  alpine: {
    shades: ['#aabfce', '#bcced9', '#d0dfe5', '#e1e9ec', '#f1f3ef'],
    flecks: ['#fafaf3', '#bacbd7', '#8daabc'],
    wear: '#b9d3e0', stripe: '#85b8d6', verge: '#e5f4ff', vergeDash: 8,
  },
  sakura: {
    shades: ['#244938', '#2c553f', '#386348', '#497251', '#65805b'],
    flecks: ['#edb6c1', '#b97d8f', '#829767'],
    wear: '#c98da6', stripe: '#dfa3ac', verge: '#de9eb7', vergeDash: 2.4,
  },
  mesa: {
    shades: ['#a2654c', '#b77b50', '#c58b55', '#d4a16b', '#e2b983'],
    flecks: ['#edcea0', '#a4694d', '#855d40'],
    wear: '#c49a62', stripe: '#e2b46f', verge: '#d58d5c', vergeDash: 4,
  },
  interlagos: {
    shades: ['#354d2e', '#466136', '#587343', '#71844e', '#8b9256'],
    flecks: ['#c38b55', '#a6a766', '#426037'],
    wear: '#97ad58', stripe: '#e6ce70', verge: '#bd895b', vergeDash: 3,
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
  const step = Math.ceil(Math.max(size / 340, ppu * 0.53));
  const rows = Math.ceil(size / step);
  const aspect = biome === 'mesa' ? [0.8, 1.8] : biome === 'alpine' ? [0.76, 1.45] : [1, 1];
  ctx.save();
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < rows; i++) {
      const x = i * step, z = j * step;
      const wx = (x - size / 2) / ppu, wz = (z - size / 2) / ppu;
      const broad = field((wx + wz * 0.28) * aspect[0] / 11, wz * aspect[1] / 11, 29);
      const detail = field(wx / 3.4, wz / 3.4, 71);
      const drift = wz * 0.54 + wx * 0.21 + 2.4 * field(wx / 12, wz / 12, 83);
      const swept = biome === 'mesa' || biome === 'alpine' || biome === 'coast';
      const bands = swept ? (Math.cos(drift) + 1) / 2 : detail;
      const tone = Math.min(4, Math.floor((broad * 0.56 + detail * 0.26 + bands * 0.18) * 5));
      ctx.fillStyle = style.shades[tone];
      ctx.fillRect(x, z, step, step);
      const grain = hash(i, j, 109);
      if (detail < 0.54 || grain > 0.47) continue;
      ctx.fillStyle = style.flecks[grain < 0.18 ? 0 : grain < 0.41 ? 1 : 2];
      const gx = x + Math.floor(hash(i, j, 31) * (step - 3));
      const gz = z + Math.floor(hash(i, j, 59) * (step - 3));
      const span = Math.max(2, Math.round(ppu * (biome === 'mesa' || biome === 'alpine' ? 0.44 : 0.22)));
      ctx.fillRect(gx, gz, span, 2);
      if (grain < 0.18) ctx.fillRect(gx + span - 1, gz - 2, 2, 2);
    }
  }
  for (let j = 1; j < rows - 1; j++) for (let i = 1; i < rows - 1; i++) {
    if (hash(i, j, 43) > 0.039) continue;
    const x = i * step, z = j * step;
    const wx = x / ppu, wz = z / ppu;
    if (field(wx / 7, wz / 7, 61) < 0.55) continue;
    ctx.fillStyle = style.flecks[2];
    if (biome === 'mesa') {
      ctx.globalAlpha = 0.42;
      for (let k = -4; k <= 4; k++) {
        ctx.fillRect(x + k * 2, z + (k > 0 ? -k : k * 2), 3, 2);
        if (k >= 0 && k < 4) ctx.fillRect(x + k * 2, z + k * 2, 2, 3);
      }
      ctx.globalAlpha = 1;
    } else if (biome === 'alpine' || biome === 'coast') {
      for (let k = -4; k <= 4; k++) {
        ctx.fillStyle = style.flecks[k < 0 ? 1 : 0];
        ctx.fillRect(x + k * 3, z + (k * k >> 2) - k, 3, 2);
      }
    } else {
      for (let k = 0; k < 5; k++) {
        ctx.fillStyle = style.flecks[k % 3];
        ctx.fillRect(x + k * 3, z + (k % 3) * 4, 3, 2);
      }
    }
  }
  ctx.restore();
}

type Box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number) => void;

const lifeStyle = {
  coast: { colors: [0xf9efd3, 0xd5e1df, 0x738e96], count: 9, speed: 1.05, height: 3.4, width: 0.52, depth: 0.17, opacity: 0.86 },
  alpine: { colors: [0xe6f3ff, 0xf8fcff, 0xc8e0f2], count: 52, speed: 0.22, height: 3.1, width: 0.13, depth: 0.16, opacity: 0.72 },
  sakura: { colors: [0xffb3cf, 0xf088b1, 0xffdce3], count: 160, speed: 0.72, height: 6.8, width: 0.23, depth: 0.18, opacity: 0.90 },
  mesa: { colors: [0xf8c482, 0xd7aa72, 0xe1ad71], count: 42, speed: 0.68, height: 0.65, width: 0.50, depth: 0.19, opacity: 0.34 },
  interlagos: { colors: [0xf0e577, 0xb5f190, 0xe7f4c9], count: 22, speed: 0.35, height: 1.6, width: 0.10, depth: 0.15, opacity: 0.68 },
};

export function createSceneryLife(biome: SceneryBiome, half: number) {
  const style = lifeStyle[biome];
  const group = new THREE.Group();
  group.name = 'scenery-life';
  group.visible = false;
  const geometry = new THREE.PlaneGeometry(1, 1);
  geometry.rotateX(-Math.PI / 2);
  if (biome === 'coast') {
    const bird = geometry.attributes.position;
    for (let i = 0; i < bird.count; i++) bird.setZ(i, bird.getZ(i) + bird.getX(i) * 0.6);
  }
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({
    transparent: true, opacity: style.opacity, depthWrite: false, toneMapped: false,
  }), style.count * (biome === 'coast' ? 2 : 1));
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(mesh);
  const stamp = new THREE.Object3D();
  const range = 42;
  const mod = (n: number, step: number) => n - Math.floor(n / step) * step;
  const seeds = Array.from({ length: style.count }, (_, i) => ({
    x: hash(i, 0, 17) * range, z: hash(i, 1, 17) * range, phase: hash(i, 2, 17),
  }));
  const wings = biome === 'coast' ? 2 : 1;
  for (let i = 0; i < mesh.count; i++) mesh.setColorAt(i, new THREE.Color(style.colors[Math.floor(i / wings) % 3]));
  return {
    group,
    update(racer?: { x: number; z: number }, time = performance.now() / 1000) {
      group.visible = !!racer;
      if (!racer) return;
      for (let i = 0; i < seeds.length; i++) {
        const seed = seeds[i];
        const x = racer.x + mod(seed.x + time * style.speed - racer.x, range) - range / 2;
        const z = racer.z + mod(seed.z + time * style.speed * 0.25 - racer.z, range) - range / 2;
        const phase = time * 1.3 + seed.phase * Math.PI * 2;
        const fall = biome === 'alpine' || biome === 'sakura' ? 1 - mod(seed.phase + time * 0.14, 1) : 0.64 + 0.24 * Math.sin(phase);
        const edge = Math.min(1, (range / 2 - Math.max(Math.abs(x - racer.x), Math.abs(z - racer.z))) / 4);
        const inWorld = Math.abs(x) < half + 5 && Math.abs(z) < half + 5;
        const scale = inWorld ? edge * (0.72 + seed.phase * 0.42) : 0;
        for (let wing = 0; wing < wings; wing++) {
          const side = wing ? -1 : 1;
          stamp.position.set(x + (wings === 2 ? side * 0.22 : biome === 'sakura' ? Math.sin(phase) * 0.8 : 0),
            0.26 + fall * style.height, z);
          stamp.rotation.set(biome === 'sakura' ? Math.sin(phase * 2.1) * 0.9 : 0,
            wings === 2 ? side * 0.4 : phase, wings === 2 ? side * Math.sin(phase * 2.9) * 0.55 : 0);
          stamp.scale.set(style.width * scale, 1, style.depth * scale);
          stamp.updateMatrix();
          mesh.setMatrixAt(i * wings + wing, stamp.matrix);
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export const dressingSize = { r: 1.38, h: 2.25 };

export function drawDressing(biome: SceneryBiome, box: Box, variant: number) {
  const put = (color: number, x: number, z: number, w: number, d: number, h: number, floor = 0) =>
    box(w, h, d, color, x, floor + h / 2, z);
  const timber = 0x754838, cream = 0xe6debc, red = 0xb75042, ink = 0x344f4f, stone = 0x6c7871;
  switch (biome) {
    case 'coast':
      if (variant === 0) {
        put(timber, 0, 0, 0.86, 2.22, 0.2);
        put(cream, 0, 0, 1.03, 1.74, 0.32, 0.2);
        put(ink, 0, 0, 0.69, 1.42, 0.07, 0.49);
        for (const z of [-0.85, 0.85]) put(cream, 0, z, 0.55, 0.56, 0.22, 0.3);
        for (const z of [-0.4, 0.4]) put(timber, 0, z, 0.75, 0.16, 0.12, 0.56);
      } else if (variant === 1) {
        for (const [x, z] of [[-0.6, 0.2], [0.44, -0.33], [0.38, 0.55]]) {
          put(red, x, z, 0.46, 0.46, 0.35);
          put(cream, x, z, 0.41, 0.41, 0.14, 0.31);
          put(ink, x, z, 0.13, 0.13, 0.15, 0.45);
        }
      } else {
        put(0xb88c5a, 0, 0, 2.28, 1.26, 0.14);
        for (const x of [-0.96, 0.96]) put(timber, x, 0, 0.18, 0.24, 0.95);
        for (let k = -3; k <= 3; k++) {
          put(0x396d76, k * 0.25, 0, 0.06, 1.05, 0.04, 0.18);
          put(0x396d76, 0, k * 0.14, 1.74, 0.04, 0.03, 0.19);
        }
      }
      break;
    case 'sakura':
      if (variant === 0) {
        for (const x of [-0.73, 0.73]) {
          put(stone, x, 0, 0.33, 0.33, 0.17);
          put(red, x, 0, 0.21, 0.22, 1.87, 0.16);
        }
        put(red, 0, 0, 1.87, 0.19, 0.15, 1.52);
        put(red, 0, 0, 2.28, 0.25, 0.16, 1.93);
        put(ink, 0, 0, 2.48, 0.34, 0.14, 2.06);
        for (const x of [-1.08, 1.08]) put(ink, x, 0, 0.29, 0.34, 0.10, 2.15);
      } else if (variant === 1) {
        put(0xafaa91, 0, 0, 2.12, 1.58, 0.06);
        for (const z of [-0.53, -0.25, 0.03, 0.32, 0.58]) put(cream, -0.17, z, 1.57, 0.055, 0.026, 0.057);
        for (const [x, z, w] of [[0.43, -0.16, 0.49], [-0.52, 0.24, 0.38], [0.66, 0.39, 0.32]]) {
          put(stone, x, z, w, w * 0.76, w * 0.77, 0.06);
        }
      } else {
        for (const [x,z] of [[-0.6,0.35],[0.25,0.36],[0.82,0.07]]) put(stone, x, z, 0.4, 0.38, 0.09);
        put(timber, -0.28, -0.35, 0.2, 0.21, 0.98);
        put(0xb77f9a, -0.28, -0.32, 1.15, 0.96, 0.47, 0.78);
        put(0xd591a8, -0.39, -0.41, 0.81, 0.74, 0.34, 1.14);
        put(0xedb6c1, -0.24, -0.45, 0.54, 0.57, 0.22, 1.39);
      }
      break;
    case 'mesa':
      if (variant === 0 || variant === 2) {
        for (const [x, z, h] of [[-0.61, -0.2, 1.05], [0.18, 0.17, 1.73], [0.72, -0.38, 0.72]]) {
          put(0x576849, x, z, 0.21, 0.21, h);
          put(0x6b7a51, x + 0.21, z, 0.28, 0.15, 0.13, h * 0.45);
          put(0x576849, x + 0.30, z, 0.14, 0.15, h * 0.29, h * 0.45);
          put(0x6b7a51, x, z, 0.14, 0.14, 0.08, h - 0.01);
        }
      }
      if (variant !== 0) {
        put(cream, -0.45, 0.55, 0.45, 0.29, 0.24);
        for (const x of [-0.69,-0.21]) put(cream, x, 0.49, 0.18, 0.14, 0.21);
        put(cream, -0.45, 0.74, 0.22, 0.25, 0.15);
        for (const x of [-0.55,-0.35]) put(timber, x, 0.61, 0.07, 0.083, 0.026, 0.23);
        put(0x98563d, 0.4, 0.44, 0.62, 0.47, 0.42);
        put(0xe1a470, 0.36, 0.44, 0.44, 0.34, 0.15, 0.37);
      }
      break;
    case 'alpine':
      if (variant === 0) {
        for (const [x, z, s] of [[-0.59, 0.1, 0.74], [0.36, -0.29, 1]]) {
          put(timber, x, z, 0.17, 0.17, 0.45);
          for (let k = 0; k < 4; k++) {
            const w = s * (1.06 - 0.23 * k), y = (0.39 + k * 0.38) * s;
            put(0x435e54, x, z, w, w, 0.35 * s, y);
            put(0xf4f7f6, x, z, w * 0.89, w * 0.89, 0.075, y + 0.34 * s);
          }
        }
      } else if (variant === 1) {
        const snow = 0xf4f7f6;
        put(0xa2bac4, 0, 0, 2.15, 1.4, 0.16);
        put(snow, -0.33, 0.13, 0.84, 0.84, 0.43, 0.16);
        put(snow, -0.33, 0.13, 0.61, 0.61, 0.4, 0.56);
        put(snow, -0.33, 0.13, 0.45, 0.45, 0.35, 0.91);
        put(red, -0.33, 0.13, 0.49, 0.49, 0.075, 0.89);
        put(ink, -0.33, 0.13, 0.51, 0.51, 0.08, 1.23);
        put(ink, -0.33, 0.13, 0.32, 0.32, 0.18, 1.30);
      } else {
        for (const x of [-0.92, 0.92]) put(timber, x, 0, 0.16, 0.18, 0.82);
        for (let k = -3; k <= 3; k++) put(red, k * 0.26, 0, 0.16, 0.11, 0.55, 0.15);
        for (const y of [0.24, 0.53]) put(cream, 0, 0.02, 1.87, 0.08, 0.055, y);
      }
      break;
    case 'interlagos': {
      const green = 0x287050, yellow = 0xe3bc51;
      if (variant === 0) {
        put(stone, 0, 0, 1.21, 1.15, 0.23);
        put(green, 0, 0, 1.01, 0.92, 0.87, 0.23);
        put(0x396d76, 0, 0.46, 0.72, 0.09, 0.47, 0.55);
        put(cream, 0, 0, 1.42, 1.25, 0.14, 1.10);
        put(yellow, 0, 0, 1.36, 0.74, 0.08, 1.23);
      } else if (variant === 1) {
        for (const x of [-0.66, 0.66]) put(stone, x, 0, 0.16, 0.17, 1.39);
        put(green, 0, 0, 2.21, 0.21, 0.78, 0.84);
        put(yellow, 0, 0.12, 1.93, 0.06, 0.10, 1.36);
        for (const x of [-0.48, 0, 0.48]) put(cream, x, 0.13, 0.31, 0.055, 0.23, 1.04);
      } else {
        put(timber, -0.3, -0.2, 0.17, 0.17, 1.61);
        for (const [x, z] of [[-0.64,-0.2],[0.09,-0.18],[-0.29,-0.55],[-0.29,0.12]]) {
          put(0xc388bb, x, z, 0.68, 0.52, 0.19, 1.52);
        }
        put(0xe0a2ce, -0.29, -0.22, 0.48, 0.46, 0.17, 1.68);
        put(0xaa805c, 0.51, 0.55, 0.84, 0.44, 0.05);
        for (const x of [0.26, 0.51, 0.73]) put(0xf3cd59, x, 0.55, 0.12, 0.12, 0.1, 0.04);
      }
      break;
    }
  }
}

export const sceneryDimensions: Record<SceneryBiome, { r: number; h: number }> = {
  coast: { r: 3.05, h: 2.9 },
  alpine: { r: 2.65, h: 3.25 },
  sakura: { r: 2.75, h: 3.55 },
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
      for (const side of [-1, 1]) {
        put(stone, 0, side * 1.23, 3.62, 0.32, 0.16, 0.32);
        put(roof, -0.67, side * 1.22, 0.74, 0.14, 1.34, 0.34);
        for (const x of [0.31, 1.02]) {
          put(roof, x, side * 1.22, 0.64, 0.16, 0.66, 0.94);
          put(0xffca78, x, side * 1.31, 0.47, 0.04, 0.46, 1.04);
          put(wood, x, side * 1.34, 0.08, 0.04, 0.48, 1.04);
        }
        put(red, 0, side * 1.35, 3.66, 0.11, 0.19, 1.78);
        put(roof, side * 1.61, -0.41, 0.12, 0.66, 0.63, 0.91);
        put(0xffca78, side * 1.68, -0.41, 0.04, 0.46, 0.43, 1.01);
        put(roof, side * 1.61, 0.49, 0.12, 0.66, 0.63, 0.91);
        put(0xffca78, side * 1.68, 0.49, 0.04, 0.46, 0.43, 1.01);
      }
      for (let i = 0; i < 5; i++) {
        const d = 2.91 - i * 0.54, y = 1.98 + i * 0.2;
        put(roof, 0, 0, 3.83, d, 0.2, y);
        put(i < 2 ? 0xa2bac4 : snow, 0, 0, 3.71, d - 0.1, 0.08, y + 0.17);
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
      const eaves = (w: number, d: number, y: number) => {
        put(wood, 0, 0, w - 0.16, d - 0.16, 0.14, y - 0.09);
        for (let i = 0; i < 4; i++) {
          put(i % 2 ? ink : 0x476665, 0, 0, w - i * 0.38, d * (1 - i * 0.25), 0.16, y + i * 0.15);
        }
        for (const x of [-1, 1]) for (const z of [-1, 1]) {
          put(ink, x * (w / 2 - 0.13), z * (d / 2 - 0.15), 0.49, 0.42, 0.14, y + 0.14);
          put(red, x * (w / 2), z * (d / 2 - 0.08), 0.2, 0.25, 0.13, y + 0.25);
        }
        put(red, 0, 0, w - 0.95, 0.18, 0.12, y + 0.55);
      };
      eaves(4.18, 2.53, 1.68);
      put(red, 0, 0, 2.04, 1.04, 0.6, 2.13);
      eaves(2.83, 1.74, 2.7);
      put(0xd8b77d, 0, 0, 0.14, 0.14, 0.24, 3.31);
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
      const shirts = [green, yellow, cream, 0xb75042, 0x396d76];
      put(shade, 0, 0, 5.5, 2.86, 0.24);
      for (let i = 0; i < 4; i++) {
        const y = 0.24 + i * 0.38, z = -0.98 + i * 0.64;
        put(concrete, 0, z, 5.2, 0.66, y + 0.23);
        put(shade, 0, z - 0.3, 5.2, 0.08, 0.08, y + 0.23);
        for (let k = -5; k <= 5; k++) {
          if (k === 0) continue;
          put((k + i + variant) % 3 ? green : yellow, k * 0.43, z + 0.11, 0.31, 0.33, 0.23, y + 0.23);
          if (hash(k, i, variant) < 0.72) {
            put(shirts[(k + i + variant + 10) % shirts.length], k * 0.43, z, 0.24, 0.24, 0.34, y + 0.24);
            put((k + i) % 2 ? 0xbf875f : 0xe8bd8c, k * 0.43, z, 0.18, 0.18, 0.19, y + 0.58);
          }
        }
      }
      for (const x of [-2.38, 2.38]) put(shade, x, 1.04, 0.19, 0.19, 2.7, 0.24);
      put(green, 0, 1.04, 5.44, 0.76, 0.16, 2.94);
      put(yellow, 0, 0.63, 5.45, 0.12, 0.17, 2.91);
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
