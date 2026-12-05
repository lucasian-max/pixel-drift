// src/carModel.ts — 1980s cream wedge supercar (Three.js r187, no textures)
// Axes: +Z = forward (nose), +X = right, +Y = up. Ground at y = 0.
// Size: ~4.6 L × 2.05 W × 0.95 H. Built on the shared CarShell kit the other
// two bespoke bodies ride on; only the hero's tucked underside differs.
import * as THREE from 'three';
import { buildRallyCar } from './rallyCar';
import { buildDesertCar } from './desertCar';
import { CarShell, S, bodyAt, type Section } from './carKit';

// The hero's underside tucks a full 0.1 in from the flank, not the kit's 0.04.
const P = (z: number, yb: number, yl: number, hw: number, ys: number, tw: number, yt: number): Section =>
  S(z, yb, yl, hw, ys, tw, yt, hw - 0.1);

// Body stations, nose → tail. Low pointed nose, raised front fenders, flat mid, short deck.
const BODY: Section[] = [
  P(2.30, 0.20, 0.26, 0.66, 0.32, 0.50, 0.34),
  P(1.95, 0.17, 0.24, 0.86, 0.50, 0.66, 0.48),
  P(1.45, 0.15, 0.22, 0.95, 0.72, 0.70, 0.63),
  P(0.95, 0.15, 0.22, 0.97, 0.68, 0.78, 0.65),
  P(0.50, 0.15, 0.22, 0.98, 0.64, 0.80, 0.66),
  P(-0.90, 0.15, 0.22, 0.98, 0.66, 0.80, 0.70),
  P(-1.50, 0.15, 0.22, 0.98, 0.73, 0.76, 0.71),
  P(-1.95, 0.17, 0.24, 0.97, 0.70, 0.84, 0.72),
  P(-2.30, 0.22, 0.28, 0.93, 0.66, 0.82, 0.70),
];

// Greenhouse stations (sunk into the deck).
const CABIN: Section[] = [
  P(0.66, 0.58, 0.60, 0.80, 0.64, 0.72, 0.655),
  P(-0.25, 0.60, 0.62, 0.82, 0.71, 0.58, 0.93),
  P(-0.95, 0.62, 0.64, 0.82, 0.72, 0.58, 0.93),
  P(-1.35, 0.64, 0.66, 0.78, 0.70, 0.62, 0.74),
];

// Hero wheel: 0.33 m tyre, gold face, no tread blocks.
const WHEEL = {
  radius: 0.33,
  width: 0.26,
  cylSeg: 14,
  tyreOutline: 1.03,
  treads: 0,
  treadH: 0,
  treadD: 0,
  treadR: 0,
  discR: 0.25,
  discH: 0.02,
  discSeg: 14,
  rim: [0.22, 0.03] as [number, number],
  rimSeg: 14,
  spoke: [0.03, 0.2, 0.06] as [number, number, number],
  spokeAt: [0.01, 0.11] as [number, number],
  hubR: 0.075,
  capR: 0.045,
  capX: 0.025,
};

const FRONT_Z = 1.45;
const REAR_Z = -1.5;

const PALETTES = [
  { body: 0xf1e4bc, a: 0x1fa59a, b: 0xc2287e },
];

// one extra slot each for the sheet-built rally car and desert buggy
const RALLY_VARIANT = PALETTES.length;
const DESERT_VARIANT = RALLY_VARIANT + 1;
export const CAR_VARIANTS = PALETTES.length + 2;
export const CAR_NAMES = ['PEARL GT', 'GROUP B', 'DUNE RUNNER'];

export function buildCarModel(variant = 0): THREE.Group {
  if (variant === RALLY_VARIANT) return buildRallyCar();
  if (variant === DESERT_VARIANT) return buildDesertCar();
  const pal = PALETTES[((variant % PALETTES.length) + PALETTES.length) % PALETTES.length];
  const shell = new CarShell([FRONT_Z, REAR_Z].map(z => ({ z, radius: 0.365, cy: WHEEL.radius, innerX: 0.70 })));
  const car = shell.car;
  const box = shell.box.bind(shell);
  const beam = shell.beam.bind(shell);
  const outline = shell.outline.bind(shell);
  const at = (z: number) => bodyAt(BODY, z);

  const M = {
    cream: shell.lam(pal.body),
    dark: shell.lam(0x17191f),
    glass: shell.lam(0x203c50),
    glint: shell.decal(0x739ba9),
    well: shell.lam(0x0c0d10),
    tyre: shell.lam(0x141414),
    gold: shell.lam(0xc49a2c),
    lamp: shell.lam(0xe4f4ee, { emissive: 0x344943 }),
    amber: shell.lam(0xf0a030, { emissive: 0x402000 }),
    teal: shell.decal(pal.a),
    magenta: shell.decal(pal.b),
  };

  // ---------- Body (cream, black skirt on underside + lower chamfers) ----------
  const skirtEdges = new Set([0, 1, 7]);
  const body = shell.hull(BODY, [M.cream, M.dark], skirtEdges);
  body.name = 'body';
  car.add(outline(body, 1.014));

  // Real, recessed wheel pockets: the cream fender no longer covers the tyre face.
  for (const s of [1, -1] as const) for (const z of [FRONT_Z, REAR_Z]) {
    shell.archWell(BODY, z, s, { r: 0.365, cy: WHEEL.radius, y0: 0.14 }, shell.decal(0x10171c));
    shell.flare(z, s, { ro: 0.405, ri: 0.365, cy: WHEEL.radius, y0: 0.16, depth: 0.035, x: at(z).hw - 0.006 }, M.cream);
  }

  // ---------- Greenhouse: black glass + cream A-pillars, roof, rails, C-pillars ----------
  const cabin = shell.hull(CABIN, [M.glass], new Set());
  cabin.name = 'cabin';
  car.add(outline(cabin, 1.012));
  shell.deckStrip(CABIN, -0.40, -0.25, 0.55, -0.20, M.glint, 0.007);

  for (const s of [1, -1] as const) {
    beam(new THREE.Vector3(s * 0.73, 0.655, 0.64), new THREE.Vector3(s * 0.59, 0.935, -0.25), 0.05, M.cream); // A-pillar
    beam(new THREE.Vector3(s * 0.59, 0.935, -0.25), new THREE.Vector3(s * 0.59, 0.935, -0.95), 0.04, M.cream); // roof rail
    beam(new THREE.Vector3(s * 0.59, 0.935, -0.95), new THREE.Vector3(s * 0.66, 0.74, -1.35), 0.05, M.cream); // C-pillar
    beam(new THREE.Vector3(s * 0.82, 0.68, -0.60), new THREE.Vector3(s * 0.60, 0.93, -0.60), 0.035, M.dark); // window division
    box(0.10, 0.045, 0.12, M.dark, s * 0.88, 0.69, 0.43);
    box(0.14, 0.085, 0.20, M.cream, s * 0.99, 0.72, 0.43); // aero mirror
  }
  box(1.12, 0.015, 0.68, M.cream, 0, 0.938, -0.6); // roof panel

  // ---------- Engine-lid vents ----------
  box(1.04, 0.03, 0.6, M.dark, 0, 0.725, -1.72);
  for (let i = 0; i < 6; i++) box(0.98, 0.025, 0.04, M.cream, 0, 0.745, -1.48 - i * 0.095);
  box(0.06, 0.03, 0.6, M.cream, 0, 0.745, -1.72);

  // ---------- Bonnet twin stripes ----------
  shell.deckStrip(BODY, -0.16, -0.045, 2.2, 0.62, M.teal, 0.006);
  shell.deckStrip(BODY, 0.045, 0.16, 2.2, 0.62, M.magenta, 0.006);
  shell.deckStrip(CABIN, -0.16, -0.045, -0.28, -0.92, M.teal, 0.018);
  shell.deckStrip(CABIN, 0.045, 0.16, -0.28, -0.92, M.magenta, 0.018);

  // ---------- Flank band (teal, magenta beneath) + wheel wells + markers ----------
  const teal: [number, number][] = [[0.4, 0.34], [-0.45, 0.34], [-0.85, 0.62], [-0.67, 0.62], [-0.36, 0.42], [0.4, 0.42]];
  const mag: [number, number][] = [[0.4, 0.26], [-0.55, 0.26], [-1.02, 0.62], [-0.85, 0.62], [-0.45, 0.34], [0.4, 0.34]];

  for (const s of [1, -1] as const) {
    shell.sidePanel(teal, s, 0.98 + 0.006, M.teal);
    shell.sidePanel(mag, s, 0.98 + 0.006, M.magenta);
    shell.sidePanel([[-0.83, 0.44], [-1.06, 0.43], [-1.06, 0.65], [-0.66, 0.62]], s, 0.992, shell.decal(0x162329)); // deep quarter intake
    box(0.026, 0.028, 0.16, M.dark, s * 0.992, 0.60, -0.36); // door handle
    box(0.018, 0.30, 0.018, M.dark, s * 0.988, 0.48, 0.43); // shut line
    box(0.075, 0.055, 1.94, M.dark, s * 0.96, 0.20, -0.04); // sculpted rocker
    box(0.02, 0.04, 0.12, M.amber, s * (at(1.75).hw + 0.005), 0.36, 1.75); // side marker
  }

  // ---------- Nose ----------
  box(1.3, 0.05, 0.16, M.dark, 0, 0.16, 2.26);   // black splitter lip
  box(0.7, 0.04, 0.05, M.dark, 0, 0.24, 2.29);  // slim intake slot
  for (const s of [1, -1]) {
    const l = box(0.18, 0.03, 0.08, M.amber, s * 0.4, 0.43, 2.1);
    l.rotation.x = 0.38;
    box(0.30, 0.075, 0.03, M.dark, s * 0.50, 0.280, 2.305); // fascia driving lamp
    box(0.24, 0.050, 0.02, M.lamp, s * 0.50, 0.280, 2.320);
    box(0.33, 0.14, 0.24, M.dark, s * 0.48, 0.63, 1.72); // raised pop-up headlight
    box(0.28, 0.028, 0.22, M.cream, s * 0.48, 0.71, 1.72);
    box(0.26, 0.09, 0.025, M.lamp, s * 0.48, 0.635, 1.85);
  }

  // ---------- Tail: black bar, red lights, diffuser ----------
  box(1.72, 0.15, 0.04, M.dark, 0, 0.52, -2.31);
  for (const s of [1, -1]) {
    shell.tailLamp(0.42, 0.07, s * 0.55, 0.53, -2.335);
  }
  outline(box(1.5, 0.1, 0.3, M.dark, 0, 0.17, -2.2), 1.03);
  for (let i = 0; i < 4; i++) box(0.02, 0.12, 0.28, M.dark, -0.45 + i * 0.3, 0.12, -2.22);
  for (const s of [1, -1]) {
    shell.cylZ(0.055, 0.12, 10, M.gold, s * 0.61, 0.24, -2.34);
    shell.cylZ(0.036, 0.125, 10, M.well, s * 0.61, 0.24, -2.35);
  }

  // ---------- Wing: blade on two slim vertical plates ----------
  for (const s of [1, -1]) {
    outline(box(0.04, 0.24, 0.26, M.dark, s * 0.78, 0.81, -2.17), 1.03);
    outline(box(0.04, 0.14, 0.42, M.dark, s * 0.99, 0.9, -2.15), 1.03); // blade endplate
  }
  const blade = box(1.98, 0.045, 0.4, M.dark, 0, 0.93, -2.15);
  blade.name = 'wing';
  outline(blade, 1.03);

  // ---------- Wheels ----------
  return shell.finish({
    wheel: WHEEL,
    mats: { tyre: M.tyre, ink: M.well, face: M.gold },
    frontZ: FRONT_Z,
    rearZ: REAR_Z,
  });
}
