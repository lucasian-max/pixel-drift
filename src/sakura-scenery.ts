import { BoxGeometry, Color, DynamicDrawUsage, EqualDepth, Group, InstancedBufferAttribute, InstancedMesh, MathUtils, Matrix4, MeshBasicMaterial, Object3D, Vector3 } from 'three';

type Box = (g: Group, w: number, h: number, d: number, color: number, x: number, y: number, z: number) => Object3D;
type Clear = (x: number, z: number, radius: number) => boolean;
type Point = { x: number; z: number };

const ink = 0x263c40, wood = 0x6e3c35, red = 0xb94340, cream = 0xffe5b3;
const gold = 0xcd9250, stone = 0x77847e;
const pink = [0xd66d9c, 0xf79fbb, 0xffcad8, 0xffe4e6];
const green = [0x376447, 0x54885a, 0x86a770];

export function createSakuraCanopy(root: Group, track: Point[], roadHalf: number) {
  const parts: { parent: Group; part: Object3D; color: number; gate: boolean }[] = [];
  const addPart = (gate: boolean): Box => (parent, w, h, d, color, x, y, z) => {
    const part = new Object3D();
    part.position.set(x, y, z);
    part.scale.set(w, h, d);
    parts.push({ parent, part, color, gate });
    return part;
  };
  const approach = [42, 70, 100, 126].map((i) => new Vector3(track[i].x, 0.55, track[i].z));
  const segments = approach.slice(1).map((end, i) => {
    const start = approach[i], delta = end.clone().sub(start);
    return { start, delta, lengthSquared: delta.lengthSq() };
  });
  const cutaway = { value: 0 };
  const sightline = { value: new Vector3() };
  const colorMaterial = new MeshBasicMaterial({ toneMapped: false, transparent: true, depthWrite: false, depthFunc: EqualDepth });
  const depthMaterial = new MeshBasicMaterial({ toneMapped: false, transparent: true, colorWrite: false });
  const fade: MeshBasicMaterial['onBeforeCompile'] = (shader) => {
    Object.assign(shader.uniforms, {
      sakuraCutaway: cutaway, sakuraApproach: { value: approach }, sakuraSightline: sightline,
      sakuraRoadHalf: { value: roadHalf },
    });
    const varyings = 'varying vec2 sakuraViewPosition;\nvarying vec2 sakuraBox;\n';
    shader.vertexShader = 'attribute vec2 sakuraFadeBox;\n' + varyings + shader.vertexShader.replace(
      '#include <project_vertex>', '#include <project_vertex>\nsakuraViewPosition = mvPosition.xy;\nsakuraBox = sakuraFadeBox;',
    );
    shader.fragmentShader = varyings + `
      uniform float sakuraCutaway, sakuraRoadHalf;
      uniform vec3 sakuraApproach[4], sakuraSightline;
    ` + shader.fragmentShader.replace('#include <alphatest_fragment>', `
      if (sakuraCutaway > 0.0) {
        vec2 a = (viewMatrix * vec4(sakuraApproach[0], 1.0)).xy;
        float distanceToRoad = 1000.0;
        for (int i = 1; i < 4; i++) {
          vec2 b = (viewMatrix * vec4(sakuraApproach[i], 1.0)).xy;
          vec2 segment = b - a;
          vec2 p = sakuraViewPosition - a;
          float t = clamp(dot(p, segment) / max(dot(segment, segment), 0.001), 0.0, 1.0);
          distanceToRoad = min(distanceToRoad, length(p - segment * t));
          a = b;
        }
        vec2 fromCar = sakuraViewPosition - (viewMatrix * vec4(sakuraSightline, 1.0)).xy;
        float carClear = smoothstep(2.05, 4.7, length(fromCar * vec2(1.0, 0.9)));
        float shoulder = smoothstep(sakuraRoadHalf - 2.9, sakuraRoadHalf + 4.2, distanceToRoad + sakuraBox.y);
        float canopy = mix(0.18, 1.0, shoulder);
        float opacity = mix(canopy, 0.24, sakuraBox.x) * carClear;
        diffuseColor.a *= mix(1.0, opacity, sakuraCutaway);
        if (diffuseColor.a <= 0.0) discard;
      }
      #include <alphatest_fragment>
    `);
  };
  colorMaterial.onBeforeCompile = depthMaterial.onBeforeCompile = fade;

  return {
    box: addPart(false),
    gateBox: addPart(true),
    finish() {
      const geometry = new BoxGeometry(1, 1, 1);
      const fadeBoxes = new InstancedBufferAttribute(new Float32Array(parts.length * 2), 2);
      geometry.setAttribute('sakuraFadeBox', fadeBoxes);
      const mesh = new InstancedMesh(geometry, colorMaterial, parts.length);
      mesh.name = 'sakura-canopy';
      const matrix = new Matrix4(), color = new Color();
      parts.forEach(({ parent, part, color: hex, gate }, i) => {
        parent.updateWorldMatrix(true, false);
        part.updateMatrix();
        mesh.setMatrixAt(i, matrix.multiplyMatrices(parent.matrixWorld, part.matrix));
        mesh.setColorAt(i, color.setHex(hex));
        fadeBoxes.setXY(i, Number(gate), 0.65 * Math.sin(matrix.elements[12] * 1.9 + matrix.elements[14] * 1.2));
      });
      // Blend only the nearest canopy surface, after petals and road decals,
      // so the layers of blossoms do not build back up to full opacity.
      const depth = new InstancedMesh(geometry, depthMaterial, parts.length);
      depth.name = 'sakura-canopy-depth';
      depth.instanceMatrix = mesh.instanceMatrix;
      depth.instanceColor = mesh.instanceColor;
      depth.renderOrder = 2;
      mesh.renderOrder = 3;
      root.add(depth, mesh);
    },
    update(racer?: Point) {
      if (!racer) {
        cutaway.value = 0;
        return;
      }
      sightline.value.set(racer.x, 0.65, racer.z);
      let distance = Infinity;
      for (const { start, delta, lengthSquared } of segments) {
        const x = racer.x - start.x, z = racer.z - start.z;
        const t = MathUtils.clamp((x * delta.x + z * delta.z) / lengthSquared, 0, 1);
        distance = Math.min(distance, Math.hypot(x - delta.x * t, z - delta.z * t));
      }
      cutaway.value = 1 - MathUtils.smoothstep(distance, 7, 15);
    },
  };
}

export function dressSakuraCircuit(root: Group, box: Box, crownBox: Box, clear: Clear, lake: Point, track: Point[]) {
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
  const actors: { node: Group; move: (time: number) => void }[] = [];
  const moving = (parent: Group, x: number, y: number, z: number, move: (g: Group, time: number) => void) => {
    const node = new Group();
    node.position.set(x, y, z);
    parent.add(node);
    actors.push({ node, move: (time) => move(node, time) });
    return node;
  };
  const parts: { node: Group; local: Matrix4; color: number }[] = [];
  const movingBox: Box = (node, w, h, d, color, x, y, z) => {
    const part = new Object3D();
    part.position.set(x, y, z);
    part.scale.set(w, h, d);
    parts.push({ node, local: part.matrix, color });
    part.updateMatrix();
    return part;
  };
  const from = new Vector3(), to = new Vector3(), delta = new Vector3(), up = new Vector3(0, 1, 0);
  const beam = (g: Group, a: number[], b: number[], w: number, color: number, draw = box) => {
    from.set(a[0], a[1], a[2]);
    to.set(b[0], b[1], b[2]);
    delta.subVectors(to, from);
    const o = draw(g, w, delta.length(), w, color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    o.quaternion.setFromUnitVectors(up, delta.normalize());
  };
  const roof = (g: Group, x: number, y: number, z: number, w: number, d: number) => {
    for (let i = 0; i < 4; i++) {
      box(g, w - i * 0.22, 0.16, d * (1 - i * 0.22), ink, x, y + i * 0.15, z);
    }
    for (const end of [-1, 1]) box(g, 0.34, 0.36, 0.22, red, x + end * (w / 2 - 0.32), y + 0.51, z);
  };

  // Trunks stay on the banks; alternating branches overhang from above the car and leave gaps in the canopy.
  let seed = 1419;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (const [i, [x, z, yaw]] of [[22, 34, 2.55], [29, 37, 2.55], [30, 19, -0.6], [36, 24, -0.6]].entries()) {
    if (!clear(x, z, 0.95)) continue;
    const g = district('Torii approach · arching cherry tree', x, z, yaw);
    const fork = [0, 3.8, 0.35], elbow = [0.2, 5.1, 1.8];
    const stump = [0, 0.65, 0.06];
    beam(g, [0, 0, 0], stump, 0.64, 0x563632);
    beam(g, stump, fork, 0.64, 0x563632, crownBox);
    beam(g, [-0.25, 0.08, 0.15], [-0.32, 2.6, 0.29], 0.21, wood, crownBox);
    beam(g, fork, elbow, 0.45, wood, crownBox);
    beam(g, fork, [-1.65, 5.7, -0.45], 0.34, wood, crownBox);
    for (const [k, [cx, cy, cz, r]] of [
      [-1.7, 5.85, -0.7, 1.4], [1.65, 6.2, 0.45, 1.55], [-1.9, 6.5, 2.25, 1.65],
      [0.3, 6.8, 2, 1.7], [1.8, 6.55, 3.5, 1.45], [-0.95, 6.85, 4.65, 1.6],
      [0.65, 6.15 + i % 2 * 0.25, 5.8, 1.55],
    ].entries()) {
      beam(g, elbow, [cx, cy - 0.2, cz], 0.21, wood, crownBox);
      for (let iz = -3; iz <= 3; iz++) {
        const dz = iz * 0.44;
        const width = Math.sqrt(Math.max(0, 1 - (dz / r) ** 2)) * r;
        const n = Math.floor(width / 0.43);
        for (let ix = -n; ix <= n; ix++) {
          const dx = ix * 0.43;
          const dome = Math.sqrt(Math.max(0, 1 - (dx * dx + dz * dz) / (r * r)));
          const h = 0.38 + 0.71 * dome + 0.22 * rand();
          const px = cx + dx, pz = cz + dz, py = cy + 0.32 * dome + (rand() - 0.5) * 0.25;
          const shade = (ix < 0 && iz > 0) || dome < 0.45 ? 0 : 1;
          crownBox(g, 0.49, h, 0.49, pink[shade], px, py, pz);
          crownBox(g, 0.45, 0.18, 0.45, pink[1 + Math.floor(rand() * 3)], px, py + h / 2, pz);
          if ((ix + iz + k) % 3 === 0) crownBox(g, 0.19, 0.11, 0.24, pink[3], px - 0.06, py + h / 2 + 0.12, pz);
        }
      }
    }
  }

  const roadside = (i: number, offset: number) => {
    const p = track[i], a = track[i - 3], b = track[i + 3];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const nx = (b.z - a.z) / len, nz = (a.x - b.x) / len;
    return { x: p.x + nx * offset, z: p.z + nz * offset, yaw: Math.atan2(nx, nz) };
  };
  const occupied: { x: number; z: number; r: number }[] = [];
  const reserve = (x: number, z: number, r: number) => {
    if (!clear(x, z, r) || occupied.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + r)) return false;
    occupied.push({ x, z, r });
    return true;
  };
  const cloth = [red, 0xcd5779, 0x377c7c, 0xd29145];
  for (const [i, [at, side]] of [[622, 1], [632, -1], [645, 1], [651, -1], [670, 1], [674, -1], [691, 1], [695, -1]].entries()) {
    const slot = [7.65, 8.45, 9.25].flatMap((d) => [0, -3, 3].map((di) => roadside(at + di, side * d)))
      .find(({ x, z }) => reserve(x, z, 2.25));
    if (!slot) continue;
    const { x, z } = slot;
    const yaw = slot.yaw + (side > 0 ? Math.PI : 0);
    const g = district('Hanami market · dango stall', x, z, yaw);
    box(g, 3.55, 0.18, 2.35, stone, 0, 0.09, 0);
    box(g, 3.1, 0.73, 0.86, wood, 0, 0.54, 0.46);
    box(g, 3.24, 0.12, 1.01, gold, 0, 0.96, 0.46);
    for (const px of [-1.42, 1.42]) for (const pz of [-0.75, 0.7]) post(g, px, pz, 2.33);
    for (let k = -4; k <= 4; k++) {
      const stripe = k % 2 === 0 ? cloth[i % cloth.length] : cream;
      box(g, 0.40, 0.13, 1.78, stripe, k * 0.40, 2.43, -0.19);
      box(g, 0.39, 0.15, 0.22, stripe, k * 0.40, 2.34, 0.77);
    }
    for (const px of [-0.83, 0, 0.83]) {
      box(g, 0.54, 0.06, 0.47, ink, px, 1.055, 0.46);
      for (let k = 0; k < 3; k++) {
        box(g, 0.16, 0.16, 0.22, [green[2], cream, pink[1]][k], px + (k - 1) * 0.17, 1.17, 0.58);
      }
    }
    box(g, 0.52, 0.32, 0.46, cream, -1.19, 1.17, 0.59);
    box(g, 0.43, 0.1, 0.42, cloth[i % cloth.length], -1.19, 1.38, 0.59);
    for (const px of [-1.05, -0.35, 0.35, 1.05]) {
      const curtain = moving(g, px, 2.34, 0.94, (o, t) => { o.rotation.x = 0.24 + Math.sin(t * 3.3 + px + i) * 0.29; });
      movingBox(curtain, 0.64, 0.57, 0.055, cloth[i % cloth.length], 0, -0.29, 0);
      movingBox(curtain, 0.21, 0.16, 0.06, cream, 0, -0.27, 0.015);
      movingBox(curtain, 0.08, 0.26, 0.062, cream, 0, -0.27, 0.015);
    }
    lantern(g, -1.58, 1.96, 0.91, red);
    lantern(g, 1.58, 1.96, 0.91, red);
  }

  const crowd = new Group();
  crowd.name = 'Hanami spectators';
  root.add(crowd);
  for (let i = 622; i <= 697; i += 3) for (const side of [-1, 1]) {
    const { x, z, yaw } = roadside(i, side * (5.9 + rand() * 0.8));
    if (!reserve(x, z, 0.45)) continue;
    const height = 0.83 + rand() * 0.28, phase = rand() * 6.28;
    const who = moving(crowd, x, 0, z, (o, t) => {
      o.position.y = 0.11 + 0.11 * Math.sin(t * 5.4 + phase);
      o.rotation.z = Math.sin(t * 3.6 + phase) * 0.12;
    });
    who.rotation.y = yaw + (side > 0 ? Math.PI : 0);
    const jacket = cloth[(i + (side > 0 ? 1 : 0)) % cloth.length];
    for (const px of [-0.13, 0.13]) movingBox(who, 0.19, 0.40, 0.23, ink, px, 0.22, 0);
    movingBox(who, 0.49, height * 0.58, 0.31, jacket, 0, 0.42 + height * 0.25, 0);
    movingBox(who, 0.51, 0.11, 0.33, cream, 0, 0.49, 0);
    movingBox(who, 0.35, 0.35, 0.32, i % 2 ? 0xecae85 : 0xb8795c, 0, 0.57 + height * 0.54, 0.02);
    movingBox(who, 0.41, 0.14, 0.38, i % 2 ? ink : wood, 0, 0.76 + height * 0.54, -0.02);
    const arm = moving(who, 0.23, 0.56 + height * 0.32, 0, (o, t) => {
      o.rotation.z = -1.1 + Math.sin(t * 6 + phase) * 0.55;
    });
    movingBox(arm, 0.16, 0.34, 0.17, jacket, 0, 0.15, 0);
    movingBox(arm, 0.15, 0.14, 0.15, 0xecae85, 0, 0.37, 0);
    if (i % 2 === 0) movingBox(arm, 0.32, 0.30, 0.07, cream, 0, 0.55, 0);
  }

  const strings = new Group();
  strings.name = 'Hanami lantern crossings';
  root.add(strings);
  for (const [i, at] of [627, 648, 669, 691].entries()) {
    const supports = [-1, 1].map((side) => [6.4, 7.1, 8.1, 9.2].map((d) => roadside(at, side * d))
      .find(({ x, z }) => clear(x, z, 0.35)));
    const [left, right] = supports;
    if (!left || !right) continue;
    const g = new Group();
    strings.add(g);
    for (const { x, z, yaw } of [left, right]) {
      box(g, 0.42, 0.3, 0.42, stone, x, 0.15, z);
      post(g, x, z, 6.1, red);
      box(g, 0.32, 0.16, 0.32, gold, x, 6.12, z);
      const flag = moving(g, x, 4.45, z, (o, t) => {
        o.rotation.y = yaw + Math.PI / 2 + Math.sin(t * 2.6 + i) * 0.25;
        o.rotation.x = Math.sin(t * 3.8 + i) * 0.24;
      });
      movingBox(flag, 1.00, 1.48, 0.05, cloth[i], 0, -0.77, 0);
      movingBox(flag, 1.14, 0.085, 0.10, gold, 0, 0, 0);
      movingBox(flag, 0.34, 0.46, 0.07, cream, 0, -0.66, 0);
      movingBox(flag, 0.57, 0.23, 0.07, cream, 0, -0.66, 0);
      movingBox(flag, 0.74, 0.065, 0.075, cream, 0, -1.27, 0);
    }
    const wire = (t: number) => [left.x + (right.x - left.x) * t, 6.02 - Math.sin(t * Math.PI) * 0.72,
      left.z + (right.z - left.z) * t];
    for (let j = 1; j <= 12; j++) beam(g, wire((j - 1) / 12), wire(j / 12), 0.05, wood);
    for (let j = 1; j <= 7; j++) {
      const [x, y, z] = wire(j / 8);
      const lamp = moving(g, x, y, z, (o, t) => {
        o.rotation.z = Math.sin(t * 2.8 + j * 0.65 + i) * 0.24;
        o.rotation.x = Math.sin(t * 2.1 + j) * 0.14;
      });
      movingBox(lamp, 0.06, 0.21, 0.06, ink, 0, -0.1, 0);
      movingBox(lamp, 0.56, 0.61, 0.56, j % 2 ? 0xf97652 : 0xf7b04b, 0, -0.49, 0);
      movingBox(lamp, 0.62, 0.33, 0.62, j % 2 ? 0xffbb77 : 0xffe4a5, 0, -0.47, 0);
      movingBox(lamp, 0.34, 0.10, 0.34, cream, 0, -0.18, 0);
      movingBox(lamp, 0.35, 0.08, 0.35, ink, 0, -0.81, 0);
      movingBox(lamp, 0.08, 0.21, 0.08, red, 0, -0.94, 0);
    }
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
    const bell = moving(g, 0, 2.9, 0, (o, t) => { o.rotation.z = Math.sin(t * 2.3) * 0.26; });
    movingBox(bell, 0.15, 0.48, 0.15, gold, 0, -0.21, 0);
    movingBox(bell, 0.73, 1.10, 0.71, green[0], 0, -0.97, 0);
    movingBox(bell, 0.97, 0.21, 0.91, gold, 0, -1.48, 0);
    movingBox(bell, 1.09, 0.10, 1.02, ink, 0, -1.59, 0);
    const striker = moving(g, 0.74, 2.55, 0.42, (o, t) => { o.rotation.x = Math.sin(t * 2.3 + 0.7) * 0.32; });
    movingBox(striker, 0.08, 0.84, 0.08, gold, 0, -0.42, 0);
    movingBox(striker, 0.21, 0.22, 1.26, wood, 0, -0.89, 0);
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
  for (const [i, [x, z]] of [[-3.2, 1.55], [0.6, 2.55], [2.4, -1.95],
    [-2.4, -2.7], [4.6, 1.85], [-4.75, -1.9]].entries()) {
    const fish = moving(pond, x, 0.024, z, (o, t) => {
      const a = t * (0.58 + i * 0.037) + i * 2.4;
      o.position.set(x + Math.cos(a) * 0.46, 0.024, z + Math.sin(a) * 0.34);
      o.rotation.y = Math.atan2(-Math.sin(a) * 0.46, Math.cos(a) * 0.34);
    });
    const spot = i % 2 ? red : gold;
    movingBox(fish, 0.40, 0.028, 0.80, cream, 0, 0, 0);
    movingBox(fish, 0.32, 0.029, 0.27, spot, 0.035, 0.004, 0.13);
    const tail = moving(fish, 0, 0, -0.33, (o, t) => { o.rotation.y = Math.sin(t * 8 + i) * 0.40; });
    movingBox(tail, 0.52, 0.029, 0.18, spot, 0, 0, -0.09);
    movingBox(fish, 0.58, 0.019, 0.07, 0x80b7b2, 0, 0, -0.75);
  }
  for (const [i, [x, z]] of [[-5.1, 0.8], [-4.1, 1.75], [-2.9, 2.45], [4.1, -1.45], [5.2, -0.45], [2.9, -2.2]].entries()) {
    box(pond, 0.94, 0.046, 0.62, green[0], x, 0.038, z);
    box(pond, 0.58, 0.045, 0.94, green[1], x + 0.08, 0.043, z + 0.07);
    if (i % 2 === 0) {
      box(pond, 0.34, 0.13, 0.25, pink[1], x, 0.115, z);
      box(pond, 0.17, 0.11, 0.16, cream, x - 0.04, 0.20, z + 0.04);
    }
  }

  const stage = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ toneMapped: false }), parts.length);
  stage.name = 'sakura-moving-scenery';
  stage.frustumCulled = false;
  stage.instanceMatrix.setUsage(DynamicDrawUsage);
  const color = new Color();
  parts.forEach((part, i) => stage.setColorAt(i, color.setHex(part.color)));
  root.add(stage);
  const matrix = new Matrix4();
  const update = (time = performance.now() / 1000) => {
    for (const { node, move } of actors) {
      move(time);
      node.updateWorldMatrix(true, false);
    }
    parts.forEach(({ node, local }, i) => stage.setMatrixAt(i, matrix.multiplyMatrices(node.matrixWorld, local)));
    stage.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return update;
}
