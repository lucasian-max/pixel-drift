// PEARL GT — a ground-hugging, headlight-free arcade wedge.
// +Z nose, +X right, +Y up. No texture or font downloads.
import * as THREE from 'three';
import { buildRallyCar } from './rallyCar';
import { buildDesertCar } from './desertCar';
import { CarShell, S, bodyAt, type Section, type WheelStyle } from './carKit';

const BODY: Section[] = [
  S(2.40, .17, .23, .76, .29, .68, .31),
  S(2.05, .14, .21, .94, .41, .75, .40),
  S(1.45, .13, .21, 1.01, .79, .73, .76),
  S(.65, .13, .21, .96, .57, .78, .59),
  S(-.65, .13, .21, .98, .60, .79, .64),
  S(-1.50, .13, .21, 1.04, .74, .75, .70),
  S(-2.10, .16, .24, 1.02, .70, .80, .69),
  S(-2.32, .20, .28, .98, .64, .80, .66),
];
const CABIN: Section[] = [
  S(.75, .55, .57, .77, .59, .70, .61),
  S(-.15, .59, .61, .79, .70, .55, .98),
  S(-.82, .61, .63, .80, .71, .55, .98),
  S(-1.40, .63, .65, .76, .69, .65, .73),
];
const WHEEL: WheelStyle = {
  radius: .33, width: .29, cylSeg: 14, tyreOutline: 1.02,
  treads: 0, treadH: 0, treadD: 0, treadR: 0,
  discR: .25, discH: .02, discSeg: 14, rim: [.225, .025], rimSeg: 14,
  spoke: [.035, .20, .075], spokeAt: [.015, .105], hubR: .075, capR: .045, capX: .03,
};
const FRONT_Z = 1.45, REAR_Z = -1.50;
export const CAR_NAMES = ['PEARL GT', 'GROUP B', 'DUNE RUNNER'];
export const CAR_VARIANTS = CAR_NAMES.length;

export function buildCarModel(variant = 0): THREE.Group {
  if (variant === 1) return buildRallyCar();
  if (variant === 2) return buildDesertCar();
  const shell = new CarShell([FRONT_Z, REAR_Z].map(z => ({ z, radius: .365, cy: WHEEL.radius, innerX: .70 })));
  const box = shell.box.bind(shell), beam = shell.beam.bind(shell);
  const M = {
    pearl: shell.lam(0xf8eaca), ink: shell.lam(0x141d2b), glass: shell.lam(0x183d51),
    teal: shell.lam(0x17b9ad), pink: shell.lam(0xe44192), gold: shell.lam(0xe3b44d),
    tyre: shell.lam(0x151923), tealPaint: shell.decal(0x17b9ad), pinkPaint: shell.decal(0xe44192),
  };
  const body = shell.hull(BODY, [M.pearl, M.ink], new Set([0, 1, 7]));
  body.name = 'body'; shell.car.add(shell.outline(body, 1.012));
  const cabin = shell.hull(CABIN, [M.glass], new Set());
  cabin.name = 'cabin'; shell.car.add(shell.outline(cabin, 1.012));
  for (const side of [-1, 1] as const) {
    for (const z of [FRONT_Z, REAR_Z]) {
      shell.archWell(BODY, z, side, { r: .365, cy: .33, y0: .13 }, M.ink);
      shell.flare(z, side, { ro: .402, ri: .365, cy: .33, y0: .15, depth: .035, x: bodyAt(BODY, z).hw - .01 }, M.pearl);
    }
    beam(new THREE.Vector3(side * .71, .61, .74), new THREE.Vector3(side * .56, .99, -.15), .045, M.pearl);
    beam(new THREE.Vector3(side * .56, .99, -.15), new THREE.Vector3(side * .56, .99, -.82), .04, M.pearl);
    beam(new THREE.Vector3(side * .56, .99, -.82), new THREE.Vector3(side * .72, .73, -1.40), .07, M.pearl);
    // Unbroken side glass: no stripes across the windows.
    box(.13, .075, .22, M.pearl, side * .94, .70, .46);
    box(.05, .035, .14, M.ink, side * .85, .67, .46);
    box(.09, .07, 1.92, M.teal, side * .97, .20, -.02);
    shell.sidePanel([[.73, .26], [.73, .36], [-.78, .36], [-1.03, .54], [-.78, .54], [-.55, .43], [.20, .43]], side, .992, M.pinkPaint);
    shell.sidePanel([[-.63, .45], [-1.04, .48], [-1.12, .67], [-.76, .61]], side, 1.012, M.ink);
    for (let i = 0; i < 3; i++) box(.025, .025, .25, M.teal, side * 1.025, .50 + i * .055, -.89);
    box(.02, .025, .16, M.ink, side * .985, .55, -.20);
    box(.065, .24, .47, M.pink, side * 1.01, .91, -2.12);
    beam(new THREE.Vector3(side * .67, .69, -1.93), new THREE.Vector3(side * .67, 1.01, -2.13), .055, M.ink);
  }
  box(1.10, .028, .66, M.pearl, 0, .989, -.48);
  // Bold offset paint blocks; the windshield stays clear.
  shell.deckStrip(BODY, -.45, -.16, 2.27, .80, M.tealPaint, .012);
  shell.deckStrip(BODY, -.12, .015, 2.27, .80, M.pinkPaint, .012);
  box(.29, .012, .65, M.teal, -.305, 1.01, -.48);
  box(.135, .012, .65, M.pink, -.052, 1.01, -.48);
  // Clean pointed nose: no headlights, pods, or amber nose markers.
  box(1.66, .055, .22, M.ink, 0, .17, 2.30);
  box(.76, .045, .028, M.ink, 0, .26, 2.406);
  box(.17, .025, .025, M.gold, 0, .33, 2.32);
  box(1.15, .025, .66, M.ink, 0, .719, -1.73);
  for (let i = 0; i < 5; i++) box(1.10, .028, .065, M.pearl, 0, .742, -1.47 - i * .13);
  const wing = box(2.08, .06, .45, M.teal, 0, 1.015, -2.12);
  wing.name = 'wing'; shell.outline(wing, 1.02);
  box(1.86, .18, .04, M.ink, 0, .49, -2.337);
  for (const side of [-1, 1]) {
    shell.tailLamp(.64, .065, side * .53, .53, -2.363);
    shell.cylZ(.065, .16, 10, M.gold, side * .61, .24, -2.36);
    shell.cylZ(.043, .17, 10, M.ink, side * .61, .24, -2.37);
  }
  box(1.64, .11, .36, M.ink, 0, .18, -2.20);
  for (const x of [-.60, -.30, 0, .30, .60]) box(.035, .14, .37, M.ink, x, .14, -2.24);
  return shell.finish({ wheel: WHEEL, mats: { tyre: M.tyre, ink: M.ink, face: M.gold }, frontZ: FRONT_Z, rearZ: REAR_Z, wheelOuterX: 1.055 });
}
