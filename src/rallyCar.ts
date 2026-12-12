// GROUP B — short-bonnet, square-shouldered turbo hatch with a roof-height wing.
import * as THREE from 'three';
import { CarShell, S, bodyAt, type Section, type WheelStyle } from './carKit';

const BODY: Section[] = [
  S(2.17, .22, .30, .87, .68, .76, .70),
  S(1.88, .19, .28, .99, .78, .85, .78),
  S(1.45, .18, .28, 1.04, .85, .86, .83),
  S(.80, .18, .28, 1.00, .83, .86, .87),
  S(0, .18, .28, 1.00, .82, .87, .89),
  S(-.85, .18, .28, 1.01, .83, .87, .89),
  S(-1.50, .18, .28, 1.05, .90, .85, .88),
  S(-2.18, .23, .31, .98, .85, .84, .87),
];
const CABIN: Section[] = [
  S(.90, .83, .85, .81, .89, .73, .91),
  S(.43, .85, .87, .84, 1.16, .66, 1.46),
  S(-.85, .87, .89, .84, 1.19, .66, 1.46),
  S(-1.48, .87, .89, .83, 1.17, .67, 1.43),
  S(-1.91, .85, .87, .81, .98, .73, 1.03),
];
const WHEEL: WheelStyle = {
  radius: .38, width: .30, cylSeg: 14, tyreOutline: 1.018,
  treads: 12, treadH: .05, treadD: .09, treadR: .36,
  discR: .255, discH: .02, discSeg: 14, rim: [.23, .028], rimSeg: 14,
  spoke: [.04, .22, .09], spokeAt: [.012, .12], hubR: .075, capR: .043, capX: .026,
};
const FRONT_Z = 1.45, REAR_Z = -1.50;

export function buildRallyCar(): THREE.Group {
  const shell = new CarShell([FRONT_Z, REAR_Z].map(z => ({ z, radius: .42, cy: .38, innerX: .70 })));
  const box = shell.box.bind(shell), beam = shell.beam.bind(shell);
  const M = {
    white: shell.lam(0xfff4dc), yellow: shell.lam(0xffc52f), red: shell.lam(0xe94b39),
    ink: shell.lam(0x182332), glass: shell.lam(0x214b60), tyre: shell.lam(0x161c24),
    silver: shell.lam(0xd7e6e6), lamp: shell.lam(0xffecc4, { emissive: 0x302009 }),
    redPaint: shell.decal(0xe94b39), yellowPaint: shell.decal(0xffc52f),
  };
  const body = shell.hull(BODY, [M.white, M.ink], new Set([0, 1, 7]));
  body.name = 'body'; shell.car.add(shell.outline(body, 1.012));
  const cabin = shell.hull(CABIN, [M.glass], new Set());
  cabin.name = 'cabin'; shell.car.add(shell.outline(cabin, 1.012));
  for (const side of [-1, 1] as const) {
    for (const z of [FRONT_Z, REAR_Z]) {
      shell.archWell(BODY, z, side, { r: .42, cy: .38, y0: .16 }, M.ink);
      // Thick yellow bolt-on arches give the hatch its square competition stance.
      shell.flare(z, side, { ro: .51, ri: .42, cy: .38, y0: .19, depth: .085, x: bodyAt(BODY, z).hw - .025 }, M.yellow);
      shell.shoulderStrip(BODY, side, .60, .84, z + .47, z - .47, M.yellowPaint, .015);
    }
    beam(new THREE.Vector3(side * .75, .91, .88), new THREE.Vector3(side * .67, 1.47, .43), .065, M.white);
    beam(new THREE.Vector3(side * .67, 1.47, .43), new THREE.Vector3(side * .68, 1.44, -1.48), .055, M.white);
    beam(new THREE.Vector3(side * .68, 1.44, -1.48), new THREE.Vector3(side * .81, 1.01, -1.91), .10, M.white);
    shell.windowPost(CABIN, -.36, side, .09, M.white);
    // Solid rear-quarter turbo intake, rather than a second pair of doors.
    shell.sidePanel([[-.89, .96], [-1.65, .96], [-1.39, 1.30], [-.89, 1.32]], side, .851, M.ink);
    for (let i = 0; i < 3; i++) box(.025, .20, .045, M.red, side * .87, 1.15, -1.02 - i * .17);
    shell.flankBand(BODY, side, 2.12, -2.12, .29, () => .43, M.yellowPaint, .012);
    box(.085, .09, 1.85, M.ink, side * 1.00, .24, -.03);
    shell.sidePanel([[.78, .44], [.78, .75], [-.66, .75], [-.66, .44]], side, 1.015, M.redPaint);
    // Chunky number-seven plate remains legible without a texture/font.
    box(.022, .31, .55, M.white, side * 1.036, .59, .04);
    shell.sidePanel([[.25, .69], [-.15, .69], [-.15, .63], [.09, .48], [.19, .48], [-.03, .62], [.25, .62]], side, 1.051, M.ink);
    box(.025, .035, .17, M.ink, side * 1.016, .78, -.42);
    box(.18, .12, .13, M.red, side * 1.04, .98, .69);
    box(.06, .05, .16, M.ink, side * .93, .94, .69);
    box(.025, .23, .28, M.ink, side * 1.04, .16, -1.99);
  }
  box(1.33, .04, 1.88, M.white, 0, 1.48, -.50);
  box(.30, .016, 1.86, M.red, -.23, 1.509, -.50);
  box(.12, .016, 1.86, M.yellow, .03, 1.509, -.50);
  const scoop = box(.50, .14, .44, M.yellow, 0, 1.56, .10);
  scoop.name = 'roof-scoop'; shell.outline(scoop, 1.025);
  box(.39, .08, .018, M.ink, 0, 1.56, .329);
  shell.deckStrip(BODY, -.45, .45, 2.10, 1.01, M.redPaint, .013);
  box(.55, .045, .32, M.ink, 0, .882, 1.11);
  for (const z of [.99, 1.10, 1.21]) box(.48, .025, .035, M.silver, 0, .912, z);
  // Four big spotlights in a yellow pod: an unmistakable rally nose.
  box(1.84, .18, .15, M.yellow, 0, .33, 2.20);
  box(1.73, .25, .06, M.ink, 0, .65, 2.20);
  for (const x of [-.66, -.23, .23, .66]) {
    shell.cylZ(.18, .10, 12, M.ink, x, .67, 2.28);
    shell.cylZ(.143, .11, 12, M.lamp, x, .67, 2.295);
  }
  box(.90, .085, .03, M.ink, 0, .32, 2.286);
  box(.09, .09, .09, M.red, -.65, .21, 2.28);
  // The elevated double-plane wing changes the entire rear silhouette.
  for (const side of [-1, 1]) {
    beam(new THREE.Vector3(side * .71, .88, -2.00), new THREE.Vector3(side * .71, 1.58, -1.97), .065, M.ink);
    box(.06, .32, .51, M.red, side * .99, 1.50, -1.99);
  }
  const wing = box(2.00, .065, .48, M.yellow, 0, 1.60, -1.99);
  wing.name = 'wing'; shell.outline(wing, 1.02);
  box(1.92, .045, .31, M.ink, 0, 1.37, -2.00);
  box(1.89, .17, .08, M.ink, 0, .64, -2.225);
  for (const side of [-1, 1]) shell.tailLamp(.43, .12, side * .60, .66, -2.275);
  box(1.83, .14, .14, M.yellow, 0, .32, -2.23);
  box(.39, .12, .025, M.white, 0, .53, -2.275);
  shell.cylZ(.075, .19, 10, M.ink, .62, .22, -2.29);
  const aerial = beam(new THREE.Vector3(-.48, 1.50, -1.14), new THREE.Vector3(-.55, 1.87, -1.25), .015, M.ink);
  aerial.name = 'aerial';
  return shell.finish({ wheel: WHEEL, mats: { tyre: M.tyre, ink: M.ink, face: M.silver }, frontZ: FRONT_Z, rearZ: REAR_Z, wheelOuterX: 1.12 });
}
