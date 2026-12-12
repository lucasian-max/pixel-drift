// DUNE RUNNER — lifted, long-roof rally-raid wagon with expedition equipment.
import * as THREE from 'three';
import { CarShell, S, bodyAt, type Section, type WheelStyle } from './carKit';

const BODY: Section[] = [
  S(2.22, .35, .43, .79, .74, .67, .77),
  S(1.88, .31, .40, .93, .86, .78, .87),
  S(1.45, .30, .40, 1.00, .96, .85, .95),
  S(.75, .30, .40, .99, .94, .86, .97),
  S(0, .30, .40, .99, .94, .86, .97),
  S(-.95, .30, .40, 1.00, .95, .86, .98),
  S(-1.50, .30, .40, 1.02, .97, .86, .98),
  S(-2.24, .35, .43, .96, .94, .84, .96),
];
const CABIN: Section[] = [
  S(.91, .92, .94, .80, .98, .73, 1.00),
  S(.36, .94, .96, .84, 1.18, .65, 1.53),
  S(-.75, .95, .97, .85, 1.21, .65, 1.54),
  S(-1.83, .94, .96, .84, 1.23, .66, 1.54),
  S(-2.17, .92, .94, .81, 1.13, .74, 1.23),
];
const WHEEL: WheelStyle = {
  radius: .45, width: .34, cylSeg: 14, tyreOutline: 1.018,
  treads: 14, treadH: .075, treadD: .11, treadR: .422,
  discR: .28, discH: .02, discSeg: 12, rim: [.255, .032], rimSeg: 12,
  band: [.365, .019], spoke: [.045, .24, .09], spokeAt: [.015, .13],
  hubR: .08, capR: .045, capX: .03,
};
const FRONT_Z = 1.45, REAR_Z = -1.50;

export function buildDesertCar(): THREE.Group {
  const shell = new CarShell([FRONT_Z, REAR_Z].map(z => ({ z, radius: .49, cy: .45, innerX: .70 })));
  const box = shell.box.bind(shell), beam = shell.beam.bind(shell);
  const M = {
    sand: shell.lam(0xf1d5a0), orange: shell.lam(0xf07828), cream: shell.lam(0xffedcb),
    ink: shell.lam(0x202c32), glass: shell.lam(0x24515a), tyre: shell.lam(0x171d22),
    metal: shell.lam(0x879995), gold: shell.lam(0xc79a43), lamp: shell.lam(0xffe9b0, { emissive: 0x271b06 }),
    orangePaint: shell.decal(0xf07828), creamPaint: shell.decal(0xffedcb),
  };
  const body = shell.hull(BODY, [M.sand, M.ink], new Set([0, 1, 7]));
  body.name = 'body'; shell.car.add(shell.outline(body, 1.012));
  const cabin = shell.hull(CABIN, [M.glass], new Set());
  cabin.name = 'cabin'; shell.car.add(shell.outline(cabin, 1.012));
  for (const side of [-1, 1] as const) {
    for (const z of [FRONT_Z, REAR_Z]) {
      shell.archWell(BODY, z, side, { r: .49, cy: .45, y0: .26 }, M.ink);
      shell.flare(z, side, { ro: .56, ri: .49, cy: .45, y0: .29, depth: .10, x: bodyAt(BODY, z).hw - .015 }, M.orange);
      box(.04, .29, .30, M.ink, side * 1.02, .22, z - .53);
    }
    beam(new THREE.Vector3(side * .75, 1.00, .90), new THREE.Vector3(side * .66, 1.54, .36), .08, M.sand);
    beam(new THREE.Vector3(side * .66, 1.55, .36), new THREE.Vector3(side * .67, 1.55, -1.83), .065, M.sand);
    beam(new THREE.Vector3(side * .67, 1.55, -1.83), new THREE.Vector3(side * .82, 1.18, -2.17), .10, M.sand);
    shell.windowPost(CABIN, -.33, side, .09, M.sand);
    shell.windowPost(CABIN, -1.12, side, .075, M.sand);
    shell.flankBand(BODY, side, 2.15, -2.19, .44, () => .68, M.orangePaint, .012);
    shell.flankBand(BODY, side, 2.15, -2.19, .68, () => .73, M.creamPaint, .014);
    box(.10, .08, 1.78, M.ink, side * 1.02, .34, -.02);
    shell.sidePanel([[.71, .48], [.71, .85], [-.45, .85], [-.45, .48]], side, 1.016, M.creamPaint);
    // Two bold bars read as the raid number 11 even when the car is small.
    for (const z of [-.12, .25]) box(.024, .25, .12, M.ink, side * 1.035, .67, z);
    box(.02, .035, .16, M.ink, side * 1.01, .86, -.46);
    box(.18, .13, .15, M.orange, side * 1.04, 1.07, .65);
    box(.06, .05, .15, M.ink, side * .94, 1.02, .65);
  }
  box(1.30, .045, 2.18, M.sand, 0, 1.56, -.74);
  shell.deckStrip(BODY, -.33, .33, 2.05, 1.00, M.orangePaint, .015);
  box(.54, .035, .25, M.ink, 0, .985, .98);
  // Exposed skid plates, raised tube bumper, and two substantial driving lamps.
  const skid = box(1.50, .07, .48, M.metal, 0, .32, 2.04);
  skid.rotation.x = -.22;
  box(1.91, .13, .16, M.ink, 0, .51, 2.25);
  box(1.46, .23, .05, M.ink, 0, .78, 2.24);
  for (const side of [-1, 1]) {
    beam(new THREE.Vector3(side * .80, .43, 2.25), new THREE.Vector3(side * .80, .88, 2.25), .085, M.ink);
    shell.cylZ(.18, .11, 12, M.ink, side * .43, .79, 2.29);
    shell.cylZ(.14, .12, 12, M.lamp, side * .43, .79, 2.31);
    box(.14, .06, .04, M.orange, side * .67, .52, 2.35);
  }
  box(.13, .10, .10, M.orange, -.62, .36, 2.30);

  // A real open basket with slotted recovery boards, not a solid roof box.
  const rack = new THREE.Group(); rack.name = 'roof-basket'; shell.car.add(rack);
  const rackBox = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const mesh = box(w, h, d, M.ink, x, y, z); rack.attach(mesh); return mesh;
  };
  for (const side of [-1, 1]) {
    for (const z of [-.05, -1.42]) rackBox(.075, .12, .10, side * .53, 1.64, z);
    rackBox(.05, .06, 1.82, side * .57, 1.72, -.74);
    rackBox(.05, .045, 1.82, side * .57, 1.87, -.74);
    for (const z of [.14, -.74, -1.62]) rackBox(.035, .15, .035, side * .57, 1.79, z);
  }
  for (const z of [.15, -1.63]) {
    rackBox(1.18, .06, .05, 0, 1.72, z);
    rackBox(1.18, .045, .05, 0, 1.87, z);
  }
  for (const z of [-.10, -.42, -.74, -1.06, -1.38]) rackBox(1.10, .03, .035, 0, 1.72, z);
  const shape = new THREE.Shape();
  shape.moveTo(-.10, -.66); shape.lineTo(.10, -.66); shape.lineTo(.15, -.59);
  shape.lineTo(.15, .59); shape.lineTo(.10, .66); shape.lineTo(-.10, .66);
  shape.lineTo(-.15, .59); shape.lineTo(-.15, -.59); shape.closePath();
  for (const z of [-.45, -.15, .15, .45]) {
    const hole = new THREE.Path();
    hole.moveTo(-.07, z - .08); hole.lineTo(-.07, z + .08);
    hole.lineTo(.07, z + .08); hole.lineTo(.07, z - .08); hole.closePath();
    shape.holes.push(hole);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: .035, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  for (const side of [-1, 1]) {
    const board = new THREE.Mesh(geo, M.orange); board.name = 'recovery-board';
    board.position.set(side * .25, 1.75, -.74); rack.add(board);
    for (const edge of [-1, 1]) {
      const rib = box(.025, .025, 1.14, M.cream, side * .25 + edge * .125, 1.80, -.74);
      rack.attach(rib);
    }
  }
  for (const z of [-.22, -1.26]) rackBox(1.07, .025, .045, 0, 1.82, z);
  // High snorkel stays outside the windshield; no glass obstruction.
  beam(new THREE.Vector3(.94, .96, .78), new THREE.Vector3(.89, 1.63, .29), .075, M.ink);
  box(.12, .12, .20, M.ink, .89, 1.68, .27);
  // A rear spare and asymmetric jerry can make the chase view unique, too.
  box(1.88, .15, .18, M.ink, 0, .44, -2.29);
  for (const side of [-1, 1]) shell.tailLamp(.28, .14, side * .72, .82, -2.285);
  const spare = shell.wheel(WHEEL, { tyre: M.tyre, ink: M.ink, face: M.gold, band: M.cream });
  spare.name = 'spare-wheel'; spare.rotation.y = Math.PI / 2;
  spare.position.set(.12, 1.12, -2.34); shell.car.add(spare);
  box(.10, .45, .16, M.ink, .12, .92, -2.25);
  const can = box(.29, .45, .18, M.orange, -.60, 1.12, -2.32); can.name = 'jerry-can';
  box(.18, .04, .11, M.ink, -.60, 1.38, -2.32);
  box(.035, .47, .025, M.ink, -.60, 1.12, -2.423);
  shell.cylZ(.055, .15, 10, M.ink, .62, .33, -2.35);
  return shell.finish({ wheel: WHEEL, mats: { tyre: M.tyre, ink: M.ink, face: M.gold, band: M.cream }, frontZ: FRONT_Z, rearZ: REAR_Z, wheelOuterX: 1.15 });
}
