import * as THREE from 'three';
import { alpineSign } from './frostbite';

type Box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number) => THREE.Object3D;
type Spot = { x: number; z: number; r: number; kind: string; label?: string };
const snow = 0xf4f8fb, ink = 0x213955, timber = 0x684536, gold = 0xffca78;
const red = 0xd15b40, teal = 0x238690, blue = 0x426fb3, ice = 0x8ad4ed, purple = 0x79578e;

export const frostbiteSectors = [
  { name: 'Icefall Switchbacks', color: teal, spots: [
    { x: -60.5, z: 6.2, r: 2.1, kind: 'bunting', label: 'ICEFALL' },
    { x: -49.7, z: 29.9, r: 2.4, kind: 'ibex' },
    { x: -29.5, z: 39.3, r: 3.1, kind: 'sculpture', label: 'THE YETI' },
    { x: -7.4, z: 22.6, r: 1.8, kind: 'snowman', label: 'PATROL' },
  ] },
  { name: 'Avalanche Shed', color: red, spots: [
    { x: -8.8, z: 50.6, r: 2.0, kind: 'bunting', label: 'WHITEOUT' },
    { x: 27.6, z: 51.2, r: 3.0, kind: 'groomer' },
    { x: 15.4, z: 28.2, r: 2.7, kind: 'bridge' },
    { x: 53.4, z: 36.4, r: 3.8, kind: 'sign', label: 'YETI SPAGHETTI' },
  ] },
  { name: 'South Sweeper', color: gold, spots: [
    { x: 71.4, z: 11.3, r: 3.2, kind: 'ibex' },
    { x: 45.1, z: -11.4, r: 2.0, kind: 'flag', label: 'WIND GAP' },
    { x: 69.3, z: -19.5, r: 3.5, kind: 'gondola' },
    { x: 42.3, z: -51.5, r: 1.8, kind: 'piste', label: 'SOUTH / 60' },
    { x: 14.2, z: -60.5, r: 2.2, kind: 'snowman', label: 'POTHEAD' },
    { x: -14.2, z: -57.7, r: 2.0, kind: 'flag', label: 'RIDGE' },
  ] },
  { name: 'Blue Run', color: blue, spots: [
    { x: -24.9, z: -44.6, r: 4.0, kind: 'skier', label: 'BLUE RUN' },
    { x: -11, z: -20.7, r: 1.5, kind: 'rider' },
    { x: -0.1, z: -37.5, r: 1.55, kind: 'piste', label: 'BLUE / 35' },
    { x: 7.2, z: -19.8, r: 2.05, kind: 'rider' },
    { x: 15.2, z: -38.7, r: 2.8, kind: 'bunting', label: 'SLOW ZONE' },
    { x: 33.2, z: -29.8, r: 2.3, kind: 'snowman', label: 'LIFTIE' },
  ] },
  { name: 'Lodge Hairpin', color: purple, spots: [
    { x: 37.9, z: -25.6, r: 1.55, kind: 'piste', label: 'LODGE / 20' },
    { x: 35.7, z: -7.6, r: 2.7, kind: 'spa', label: 'APRES SKI' },
    { x: 25.9, z: -0.8, r: 1.85, kind: 'bunting', label: 'LAST CHAIR' },
    { x: 14.5, z: -0.5, r: 2.5, kind: 'snowman', label: 'CHEF' },
  ] },
  { name: 'Lake Straight', color: teal, spots: [
    { x: 10.1, z: -2.6, r: 1.8, kind: 'piste', label: 'THIN ICE' },
    { x: 5.9, z: 0.32, r: 3.2, kind: 'fish', label: 'THE BIG ONE' },
    { x: 12.5, z: 1, r: 1.62, kind: 'hut', label: 'DERBY BAIT' },
    { x: -1.4, z: 0.85, r: 1.62, kind: 'hut', label: 'WEIGH IN' },
    { x: -18.1, z: 1, r: 2.2, kind: 'bunting', label: 'ICE DERBY' },
    { x: -25.5, z: -1, r: 3.2, kind: 'bridge' },
    { x: -36.9, z: -7.6, r: 2.8, kind: 'sculpture', label: 'ICE COD' },
    { x: -49.2, z: -36.3, r: 2.2, kind: 'ibex' },
    { x: -62.8, z: -19.7, r: 2.3, kind: 'flag', label: 'FROSTBITE' },
    { x: -38.3, z: -3.6, r: 1.6, kind: 'snowman', label: 'FISHMONGER' },
  ] },
] satisfies { name: string; color: number; spots: Spot[] }[];

type Point = { x: number; z: number };

function nearest(track: Point[], x: number, z: number) {
  return track.reduce((best, p) => Math.hypot(p.x - x, p.z - z) < Math.hypot(best.x - x, best.z - z) ? p : best);
}

function clear(spot: Spot, track: Point[], roadHalf: number) {
  const p = nearest(track, spot.x, spot.z);
  return Math.hypot(p.x - spot.x, p.z - spot.z) >= roadHalf + 2.4 + spot.r;
}

export function paintFrostbiteSectors(g: CanvasRenderingContext2D, track: Point[], roadHalf: number, half: number, ppu: number) {
  for (const { spots } of frostbiteSectors) for (const spot of spots) {
    if (!clear(spot, track, roadHalf)) continue;
    const { x, z, kind, r } = spot;
    const p = nearest(track, x, z);
    g.save();
    g.translate((x + half) * ppu, (z + half) * ppu);
    g.rotate(Math.atan2(p.z - z, p.x - x) + Math.PI / 2);
    g.scale(ppu, ppu);
    if (kind !== 'rider') {
      g.fillStyle = '#b4cbd8';
      g.beginPath();
      g.ellipse(0, 0, r, r * 0.54, 0, 0, Math.PI * 2);
      g.fill();
      for (let i = 0; i < 9; i++) {
        g.fillStyle = i % 2 ? '#f4f8fb' : '#d1e1ea';
        g.fillRect((i / 8 - 0.5) * r * 1.55, Math.sin(i * 1.8) * r * 0.31, r * 0.28, 0.15);
      }
    }
    if (kind === 'groomer' || kind === 'skier' || kind === 'rider') {
      const groomer = kind === 'groomer';
      for (const side of [-1, 1]) {
        g.strokeStyle = groomer ? '#7899ae' : '#7daac7';
        g.lineWidth = groomer ? 0.34 : 0.12;
        g.beginPath();
        g.moveTo(-r * 0.87, side * (groomer ? 0.71 : 0.17));
        g.quadraticCurveTo(0, -r * 0.65 + side * 0.3, r * 0.9, side * (groomer ? 0.71 : 0.17));
        g.stroke();
      }
      if (groomer) {
        g.fillStyle = '#e6f1f7';
        for (let i = 0; i < 13; i++) g.fillRect(-r * 0.9 + i * 0.42, -1, 0.09, 1.9);
      }
    } else {
      g.fillStyle = '#7d9dad';
      for (let i = 0; i < 9; i++) {
        g.fillRect(-r * 0.8 + i * r * 0.2, r * 0.34 + (i % 2) * 0.22, 0.19, 0.1);
      }
    }
    g.restore();
  }
}

function rider(box: Box, color: number, board: boolean) {
  for (const x of [-0.22, 0.22]) {
    box(0.22, 0.18, 0.37, ink, x, 0.19, 0.1);
    box(0.17, 0.42, 0.21, ink, x, 0.43, 0.02).rotation.x = -0.31;
    box(0.16, 0.53, 0.19, color, x * 1.59, 0.9, 0.04).rotation.z = x;
    if (!board) {
      box(0.14, 0.08, 1.67, color, x, 0.08, 0.15);
      box(0.035, 0.86, 0.04, timber, x * 2.0, 0.46, -0.15).rotation.x = 0.35;
    }
  }
  if (board) box(1.39, 0.09, 0.37, gold, 0, 0.08, 0.12);
  box(0.55, 0.52, 0.38, color, 0, 0.88, 0);
  box(0.39, 0.39, 0.38, gold, 0, 1.35, 0.08);
  box(0.4, 0.13, 0.08, ink, 0, 1.34, 0.29);
}

function iceYeti(box: Box) {
  const fur = 0xd9f5ff, shade = 0x9ed6eb;
  box(1.38, 1.23, 0.98, shade, 0, 1.66, 0);
  box(1.92, 0.76, 1.16, fur, 0, 2.34, 0);
  box(1.16, 0.86, 1.04, snow, 0, 2.94, 0.19);
  box(0.83, 0.49, 0.16, ink, 0, 2.91, 0.75);
  box(0.86, 0.17, 0.22, shade, 0, 3.17, 0.79);
  box(0.49, 0.22, 0.23, blue, 0, 2.71, 0.78);
  box(0.28, 0.09, 0.025, snow, 0, 2.72, 0.91);
  for (const s of [-1, 1]) {
    box(0.51, 0.97, 0.67, fur, s * 0.52, 0.94, 0).rotation.z = s * 0.18;
    box(0.66, 0.29, 1.0, shade, s * 0.64, 0.58, 0.32);
    for (let toe = -1; toe <= 1; toe++) box(0.15, 0.12, 0.19, snow, s * 0.64 + toe * 0.18, 0.61, 0.82);
    box(0.13, 0.12, 0.03, gold, s * 0.2, 2.96, 0.845);
    box(0.24, 0.48, 0.25, ice, s * 0.54, 3.36, 0.27).rotation.z = -s * 0.42;
    box(0.21, 0.65, 0.21, snow, s * 0.86, 2.08, 0.38).rotation.z = s * 0.32;
    for (let i = 0; i < 3; i++) box(0.24, 0.42 - i * 0.055, 0.16, i === 1 ? fur : shade,
      s * (0.23 + i * 0.19), 1.81 - i * 0.1, 0.5).rotation.z = s * 0.3;
  }
  box(0.66, 0.96, 0.76, fur, -1.15, 2.12, 0.05).rotation.z = -0.62;
  box(0.61, 0.99, 0.65, shade, -1.52, 1.61, 0.29).rotation.z = -0.26;
  box(0.73, 0.48, 0.64, snow, -1.64, 1.2, 0.43);
  box(0.69, 0.99, 0.73, fur, 1.16, 2.55, 0.05).rotation.z = -0.89;
  box(0.57, 0.85, 0.63, shade, 1.63, 3.06, 0.16).rotation.z = -0.15;
  box(0.67, 0.48, 0.67, snow, 1.73, 3.54, 0.25);
  for (let i = 0; i < 3; i++) box(0.12, 0.2 + (i % 2) * 0.12, 0.23, fur, 1.5 + i * 0.18, 3.82, 0.4);
  box(2.29, 0.19, 0.31, red, -1.01, 1.28, 0.78).rotation.z = 0.26;
  box(0.45, 0.11, 0.32, gold, -0.54, 1.4, 0.78).rotation.z = 0.26;
}

function derbyFish(parent: THREE.Group, box: Box) {
  const facet = (owner: THREE.Group, color: number, depth: number, points: [number, number][]) => {
    const path = new THREE.Shape();
    path.moveTo(...points[0]);
    for (const point of points.slice(1)) path.lineTo(...point);
    path.closePath();
    const geo = new THREE.ExtrudeGeometry(path, { depth, bevelEnabled: false });
    geo.translate(0, 0, -depth / 2);
    owner.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, toneMapped: false })));
  };
  facet(parent, 0xf87224, 0.59, [
    [-1.34, 0.19], [-1.17, 0.43], [-0.64, 0.55], [0.02, 0.51], [0.54, 0.33],
    [0.95, 0.12], [0.95, -0.12], [0.45, -0.31], [-0.12, -0.44], [-0.75, -0.42],
    [-1.22, -0.27], [-1.36, -0.11], [-1.04, -0.02],
  ]);
  facet(parent, 0xffc46a, 0.61, [
    [-1.34, -0.11], [-1.05, -0.035], [-0.54, -0.19], [0.14, -0.23], [0.71, -0.09],
    [0.45, -0.31], [-0.12, -0.44], [-0.75, -0.42], [-1.22, -0.27],
  ]);
  facet(parent, red, 0.24, [[-0.52, 0.48], [-0.24, 0.83], [0.07, 0.76], [0.37, 0.4]]);
  facet(parent, 0xb94a2f, 0.68, [[-0.48, -0.03], [0.16, -0.12], [0.02, -0.36], [-0.3, -0.25]]);
  const tail = new THREE.Group();
  tail.position.x = 0.78;
  parent.add(tail);
  facet(tail, red, 0.38, [[0, -0.16], [0, 0.16], [0.33, 0.32], [0.68, 0.5],
    [0.5, 0.12], [0.35, 0], [0.54, -0.18], [0.69, -0.48], [0.35, -0.36]]);
  for (const s of [-1, 1]) {
    box(0.23, 0.2, 0.07, snow, -0.99, 0.219, s * 0.31);
    box(0.11, 0.115, 0.075, ink, -1.032, 0.219, s * 0.346);
    box(0.035, 0.3, 0.05, 0xbf4a28, -0.71, 0.12, s * 0.307).rotation.z = 0.2;
    box(0.23, 0.087, 0.04, ink, -1.18, 0.025, s * 0.28).rotation.z = -0.24;
    for (const [i, x] of [-0.54, -0.33, -0.1, 0.14, 0.38].entries()) {
      box(0.13, 0.09, 0.035, i % 2 ? 0xffd388 : 0xffb452, x, -0.16 + (i % 2) * 0.11, s * 0.319).rotation.z = -0.26;
    }
  }
  return tail;
}

export function drawFrostbiteSectors(
  track: Point[], roadHalf: number, ground: (x: number, z: number) => number,
  boxAt: (group: THREE.Group, ...box: Parameters<Box>) => THREE.Object3D, unitBox: THREE.BoxGeometry,
) {
  const group = new THREE.Group();
  group.name = 'frostbite-sectors';
  const moving: ((time: number) => void)[] = [];
  const liveBox = (parent: THREE.Group): Box => (w, h, d, color, x, y, z) => {
    const mesh = new THREE.Mesh(unitBox, new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  };
  for (const { name, color, spots } of frostbiteSectors) {
    const sector = new THREE.Group();
    sector.name = name;
    group.add(sector);
    for (const spot of spots) {
      if (!clear(spot, track, roadHalf)) continue;
      const { x, z, r, kind, label } = spot;
      const prop = new THREE.Group();
      prop.name = label ?? kind;
      prop.userData.radius = r;
      const p = nearest(track, x, z);
      prop.position.set(x, ground(x, z), z);
      prop.rotation.y = Math.atan2(p.x - x, p.z - z);
      sector.add(prop);
      const b: Box = (...args) => boxAt(prop, ...args);
      const post = (x: number, h: number, z = 0) => {
        b(0.15, h, 0.15, timber, x, h / 2, z);
        b(0.23, 0.15, 0.23, snow, x, h, z);
      };
      const sign = (title: string, sub: string, width: number, h: number, z = 0.1) => {
        alpineSign(prop, title, sub, width, 0, h, z, color === gold ? ink : color);
      };
      switch (kind) {
        case 'piste':
        case 'sign': {
          const big = kind === 'sign', w = big ? 6.55 : 2.68, h = big ? 3.6 : 2.05;
          for (const side of [-1, 1]) post(side * w * 0.38, h);
          b(w, w * 0.31, 0.24, ink, 0, h, 0);
          sign(label!, big ? 'AL DENTE AT -20 C' : 'PISTE / KM/H', w, h, 0.13);
          if (big) b(w + 0.1, 0.16, 0.35, snow, 0, h + w * 0.16, 0);
          break;
        }
        case 'bunting': {
          const width = Math.min(4.55, r * 1.7);
          for (const side of [-1, 1]) post(side * width / 2, 2.8);
          b(width, 0.045, 0.05, ink, 0, 2.72, 0);
          for (let i = 0; i < 7; i++) {
            b(width / 11, 0.38, 0.09, [red, gold, teal, blue, purple][i % 5],
              width * (i - 3) / 8, 2.51, 0).rotation.z = (i - 3) * 0.06;
          }
          sign(label!, 'FROSTBITE PASS', width * 0.83, 1.72);
          break;
        }
        case 'snowman':
          b(1.48, 0.94, 1.32, 0xd1e1ea, 0, 0.49, 0);
          b(1.32, 0.72, 1.25, snow, 0, 0.67, 0.06);
          b(1.05, 0.73, 0.96, snow, 0, 1.2, 0);
          b(0.74, 0.66, 0.71, snow, 0, 1.82, 0.05);
          b(1.16, 0.17, 1.03, color, 0, 1.52, 0.04);
          b(0.21, 0.45, 0.13, color, 0.33, 1.29, 0.55);
          b(0.12, 0.13, 0.35, red, 0, 1.79, 0.47);
          for (const s of [-1, 1]) {
            b(0.11, 0.1, 0.07, ink, s * 0.18, 1.94, 0.43);
            b(0.86, 0.09, 0.1, timber, s * 0.79, 1.35, 0).rotation.z = s * 0.45;
          }
          b(0.99, 0.14, 0.86, label === 'CHEF' ? snow : ink, 0, 2.16, 0.03);
          b(0.7, 0.36, 0.61, label === 'CHEF' ? snow : label === 'POTHEAD' ? red : color, -0.04, 2.38, 0.03).rotation.z = 0.17;
          if (label === 'POTHEAD') b(0.05, 0.14, 0.66, ink, 0.53, 2.28, 0);
          break;
        case 'bridge':
          b(2.65, 0.045, 1.9, blue, 0, 0.04, 0);
          b(2.48, 0.055, 1.5, ice, 0.06, 0.06, 0);
          for (let i = -5; i <= 5; i++) b(0.25, 0.15, 1.02, i % 2 ? timber : 0x9b6b4d, i * 0.25, 0.32, 0);
          for (const s of [-1, 1]) {
            for (const end of [-1, 1]) post(end * 1.18, 0.92, s * 0.48);
            b(2.65, 0.11, 0.14, timber, 0, 0.86, s * 0.48);
            b(2.6, 0.06, 0.15, snow, 0, 0.94, s * 0.48);
          }
          break;
        case 'sculpture':
          b(3.05, 0.33, 1.85, blue, 0, 0.17, 0);
          b(2.8, 0.12, 1.7, snow, 0, 0.38, 0);
          if (label === 'THE YETI') {
            for (const [i, h] of [0.84, 1.18, 1.6, 1.49, 1.1, 0.79].entries()) {
              const x = (i - 2.5) * 0.76;
              b(0.7, h, 0.72, i % 2 ? ice : blue, x, h / 2, -1.25);
              b(0.74, 0.13, 0.78, snow, x, h, -1.25);
              b(0.19, h * 0.68, 0.15, 0xb8e4f2, x + 0.11, h * 0.62, -0.84);
            }
            iceYeti(b);
          } else {
            b(1.76, 0.87, 0.64, ice, -0.17, 1.06, 0);
            b(0.7, 0.62, 0.32, blue, 1.04, 1.26, 0).rotation.z = 0.55;
            b(0.76, 0.44, 0.35, snow, 0.04, 1.61, 0).rotation.z = 0.31;
            b(0.13, 0.13, 0.06, blue, -0.75, 1.18, 0.34);
          }
          sign(label!, 'ICE SCULPTURE', 2.32, 0.65, 0.96);
          break;
        case 'groomer':
          for (const side of [-1, 1]) {
            b(3.75, 0.45, 0.53, ink, 0, 0.25, side * 0.77);
            for (let i = -4; i <= 4; i++) b(0.12, 0.04, 0.56, blue, i * 0.39, 0.5, side * 0.77);
            b(0.12, 0.22, 0.22, gold, 1.76, 0.8, side * 0.59);
          }
          b(3.48, 0.5, 1.48, red, 0, 0.68, 0);
          b(1.4, 0.83, 1.24, ink, 0.63, 1.3, 0);
          b(1.54, 0.14, 1.37, red, 0.63, 1.78, 0);
          b(0.12, 0.66, 1.1, ice, 1.36, 1.3, 0);
          b(0.99, 0.56, 0.07, ice, 0.65, 1.33, 0.66);
          b(0.36, 0.16, 0.3, gold, 0.63, 1.93, 0);
          b(0.26, 0.73, 2.27, gold, 2.03, 0.52, 0).rotation.z = -0.23;
          b(0.44, 0.29, 2.25, red, -2.05, 0.26, 0);
          break;
        case 'ibex':
          for (const side of [-1, 1]) {
            for (const end of [-1, 1]) b(0.14, 0.67, 0.14, timber, end * 0.49, 0.38, side * 0.24);
            b(0.15, 0.63, 0.15, ink, -0.66, 1.64, side * 0.21).rotation.z = -0.42;
            b(0.13, 0.36, 0.13, ink, -0.47, 1.94, side * 0.21).rotation.z = -0.82;
          }
          b(1.35, 0.52, 0.67, 0x9b6b4d, 0, 0.84, 0);
          b(0.41, 0.59, 0.48, timber, -0.57, 1.08, 0).rotation.z = 0.3;
          b(0.56, 0.35, 0.42, 0x9b6b4d, -0.79, 1.4, 0);
          b(0.46, 0.2, 0.33, snow, -0.89, 1.34, 0);
          b(0.28, 0.22, 0.28, snow, 0.68, 0.99, 0);
          b(1.52, 0.19, 0.88, 0xabc4d3, 0.46, 0.08, -0.62);
          break;
        case 'gondola':
          for (const s of [-1, 1]) post(s * 2.8, 4.55);
          b(5.65, 0.07, 0.08, ink, 0, 4.49, 0);
          b(0.09, 0.82, 0.09, ink, 0.46, 4.05, 0);
          b(1.74, 1.15, 1.14, red, 0.46, 3.09, 0);
          b(1.52, 0.47, 0.045, ice, 0.46, 3.19, 0.58);
          b(0.08, 0.56, 0.08, ink, 0.46, 3.19, 0.61);
          b(1.8, 0.13, 1.2, snow, 0.46, 3.73, 0);
          sign('GONDOLA 02', 'SUMMIT EXPRESS', 3.1, 1.54);
          break;
        case 'spa': {
          const canopy = 0xd64236;
          b(4.6, 0.17, 2.75, timber, 0, 0.10, 0);
          for (const s of [-1, 1]) {
            post(s * 2.02, 2.45, -0.81);
            b(0.36, 0.37, 0.42, gold, s * 2.02, 2.28, -0.62);
          }
          for (let i = -3; i <= 3; i++) {
            b(0.66, 0.21, 1.23, i % 2 ? gold : canopy, i * 0.66, 2.55, -0.7).rotation.x = -0.13;
            b(0.66, 0.32, 0.12, i % 2 ? gold : canopy, i * 0.66, 2.5, -0.05);
          }
          alpineSign(prop, 'LAST CHAIR', 'LODGE / HOT SOAKS', 4.36, 3.06, -0.52, 0x8a2c34);
          b(2.47, 0.7, 2.07, timber, 0, 0.38, 0);
          b(2.03, 0.07, 1.63, teal, 0, 0.77, 0);
          b(2.44, 0.36, 0.67, 0x9b6b4d, 0, 0.2, 1.27);
          for (const s of [-1, 1]) {
            b(2.51, 0.13, 0.24, snow, 0, 0.82, s * 0.94);
            b(0.22, 0.13, 1.74, snow, s * 1.14, 0.82, 0);
          }
          for (const [i, coat] of [purple, teal, canopy].entries()) {
            const x = (i - 1) * 0.64;
            b(0.42, 0.32, 0.39, coat, x, 0.88, 0.34);
            b(0.31, 0.33, 0.31, 0xeab183, x, 1.14, 0.33);
            b(0.39, 0.16, 0.36, coat, x, 1.32, 0.33);
          }
          const cheer = liveBox(prop);
          for (const [i, coat] of [blue, purple].entries()) {
            const x = -1.83 + i * 0.58, z = -0.42 - i * 0.46;
            b(0.49, 0.81, 0.46, coat, x, 0.91, z);
            b(0.35, 0.32, 0.37, 0xeab183, x, 1.49, z);
            b(0.46, 0.22, 0.44, gold, x, 1.69, z);
            for (const s of [-1, 1]) {
              b(0.17, 0.47, 0.31, ink, x + s * 0.12, 0.43, z);
              const raised = cheer(0.17, 0.75, 0.23, coat, x + s * 0.34, 1.5, z);
              moving.push((t) => { raised.rotation.z = s * (0.46 + 0.34 * Math.sin(t * 5 + i)); });
            }
          }
          b(0.78, 0.29, 0.76, ink, 1.73, 0.3, 0.58);
          b(0.61, 0.10, 0.6, canopy, 1.73, 0.49, 0.58);
          const glow = new THREE.Mesh(new THREE.CircleGeometry(0.73, 10),
            new THREE.MeshBasicMaterial({ color: 0xffa646, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false }));
          glow.rotation.x = -Math.PI / 2;
          glow.position.set(1.54, 0.195, 0.57);
          prop.add(glow);
          const flame = liveBox(prop);
          const tongues = [-1, 0, 1].map((s) => flame(0.32, 1.22, 0.34, s ? 0xff6c37 : gold, 1.73 + s * 0.23, 0.7, 0.58));
          moving.push((t) => { glow.material.opacity = 0.40 + 0.12 * Math.sin(t * 9); });
          moving.push((t) => tongues.forEach((tongue, i) => {
            tongue.scale.y = 0.95 + 0.28 * Math.sin(t * (7 + i) + i);
            tongue.position.y = 0.49 + tongue.scale.y / 2;
            tongue.rotation.z = Math.sin(t * 8 + i) * 0.2;
          }));
          const geo = new THREE.BufferGeometry();
          const vertices = new THREE.BufferAttribute(new Float32Array(30), 3);
          geo.setAttribute('position', vertices);
          const steam = new THREE.Points(geo, new THREE.PointsMaterial({
            color: snow, size: 0.59, transparent: true, opacity: 0.72, depthWrite: false,
          }));
          steam.frustumCulled = false;
          prop.add(steam);
          moving.push((t) => {
            for (let i = 0; i < vertices.count; i++) {
              const f = (t * 0.42 + i / vertices.count) % 1;
              vertices.setXYZ(i, Math.sin(i * 2) * 0.72 + f * 0.42, 0.91 + f * 1.75, Math.cos(i * 2) * 0.52);
            }
            vertices.needsUpdate = true;
          });
          break;
        }
        case 'hut': {
          const paint = label === 'DERBY BAIT' ? 0xc34c42 : 0x238690;
          b(1.85, 1.65, 1.94, paint, 0, 0.83, 0);
          b(1.96, 0.25, 2.08, blue, 0, 1.74, 0);
          b(2.03, 0.10, 2.14, snow, 0, 1.91, 0);
          b(0.61, 1.0, 0.07, ink, 0.46, 0.53, 1);
          b(0.71, 0.48, 0.09, gold, -0.42, 1.04, 1);
          b(0.075, 0.49, 0.06, timber, -0.42, 1.05, 1.06);
          alpineSign(prop, label!, 'ICE DERBY', 1.5, 0, 1.52, 1.08, paint);
          break;
        }
        case 'fish': {
          b(4.8, 0.15, 2.82, 0x256b93, 0, 0.065, 0);
          b(4.6, 0.09, 2.62, ice, 0, 0.16, 0);
          b(1.39, 0.05, 1.3, ink, 0.45, 0.23, 0);
          for (const s of [-1, 1]) {
            post(s * 2.15, 2.32, -0.95);
            b(0.83, 0.51, 0.11, red, s * 1.77, 2, -0.95);
          }
          sign(label!, 'FROSTBITE ICE DERBY', 3.22, 2.38, -0.85);
          b(0.72, 0.22, 0.7, timber, -1.52, 0.25, 0.45);
          b(0.62, 0.8, 0.48, red, -1.48, 0.84, 0.47);
          b(0.43, 0.43, 0.43, gold, -1.48, 1.44, 0.48);
          b(0.18, 1.12, 0.22, red, -1.08, 1.28, 0.48).rotation.z = -0.85;
          b(0.07, 1.93, 0.09, timber, -0.45, 1.91, 0.44).rotation.z = -0.94;
          const catchGroup = new THREE.Group();
          catchGroup.name = 'frostbite-derby-catch';
          prop.add(catchGroup);
          const tail = derbyFish(catchGroup, liveBox(catchGroup));
          const chips = liveBox(prop);
          const drops = Array.from({ length: 11 }, (_, i) => chips(0.17, 0.17, 0.17, i % 3 ? snow : ice, 0, 0, 0));
          moving.push((t) => {
            const phase = (t * 0.76) % 1;
            const arc = Math.sin(Math.PI * phase);
            catchGroup.position.set(-0.18 + 1.06 * phase, 0.79 + arc * 1.45, 0.13);
            catchGroup.rotation.set(-0.69 + Math.sin(t * 7) * 0.14, 0, 0.63 * (phase - 0.5) - 0.23);
            tail.rotation.y = Math.sin(t * 12) * 0.38;
            drops.forEach((drop, i) => {
              const a = i * 2.399;
              const f = Math.min(1, phase * (1.7 + i % 3 * 0.3));
              drop.position.set(0.45 + Math.cos(a) * (0.2 + f * 0.96),
                0.24 + Math.sin(Math.PI * f) * (0.66 + (i % 4) * 0.26), Math.sin(a) * (0.21 + f * 0.88));
              drop.rotation.z = a + f * 2;
              drop.scale.setScalar(0.17 * (1 - f));
            });
          });
          break;
        }
        case 'flag': {
          post(0, 3.85);
          const strips = new THREE.Group();
          strips.position.set(0, 3.35, 0);
          prop.add(strips);
          const cloth = liveBox(strips);
          const panels = Array.from({ length: 5 }, (_, i) => cloth(0.3, 0.69, 0.055, i % 2 ? snow : color, 0, 0, 0));
          moving.push((t) => panels.forEach((panel, i) => {
            panel.position.set(0.2 + i * 0.28, Math.sin(t * 4 - i * 0.72) * i * 0.036, Math.sin(t * 3 - i * 0.68) * i * 0.071);
            panel.rotation.y = Math.cos(t * 3 - i * 0.68) * i * 0.09;
          }));
          sign(label!, 'EXPOSED RIDGE', 2.5, 1.94);
          break;
        }
        case 'skier': {
          const skier = new THREE.Group();
          prop.add(skier);
          rider(liveBox(skier), red, false);
          for (const s of [-1, 1]) {
            post(s * 2, 2.1, -0.95);
            b(0.57, 0.56, 0.08, blue, s * 2, 1.84, -0.89);
          }
          sign(label!, 'BEGINNERS LOOP', 2.5, 2.14, -0.89);
          moving.push((t) => {
            const a = t * 0.96;
            skier.position.set(Math.cos(a) * 2.32, 0.04, 0.35 + Math.sin(a) * 1.15);
            skier.rotation.y = Math.atan2(-Math.sin(a) * 2.32, Math.cos(a) * 1.15);
          });
          break;
        }
        case 'rider':
          rider(b, color, true);
          if (label) {
            post(-1.34, 2.05);
            alpineSign(prop, label, '2 FISH PER HOUR', 2.55, -1.34, 1.92, 0.12, blue);
          }
          break;
      }
    }
  }
  return { group, update: (t: number) => moving.forEach((tick) => tick(t)) };
}
