import * as THREE from 'three';
import { CAR_COLLISION_RADIUS } from './car';
import { buildCoastQuirks, coastLandmarkReserve, paintCoastGround } from './coast-quirks';
import { instancedStack, loadSheet, shadowPatch, SLICE_GEO, type Placement, type StackDef } from './stack';
import { boardCrowdsProp, boardHitsProp, clearBoardPosition, clearTracksidePosition, indexTrackPoints, type BoardFootprint } from './trackside';
import { layoutId } from './layout-id.mjs';
import { alpineSign, createLiftChairs, drawFisher, drawRescueSled, drawSkiRack } from './frostbite';
import { drawFrostbiteSectors, paintFrostbiteSectors } from './frostbite-sectors';
import { createSceneryLife, drawDressing, drawScenery, dressingSize, paintTerrain, sceneryDimensions, sceneryExists, sceneryStyle } from './scenery';
import { bakeInterlagosChunks, blossom, brazilFlag, buildInterlagosModel, chaseMarker, chaseMarkerRadius, chaseMarkerSites, cornerBoard, cornerRange, corners, interlagosBoat, interlagosCornerDressing, interlagosSetPieces, juncaoHouse, skyline, terrace } from './interlagos';
import { buildLastTrainScenery, LAST_TRAIN_ID, lastTrainMap, paintPassGround, passDeckHeight, passDriveHeight, passTerrainHeight, RAIL_BOX } from './lastTrain';
import type { RailSound } from './passRail';
import { createSakuraCanopy, dressSakuraCircuit } from './sakura-scenery';
import { dressMesa } from './mesaScenery';
import { buildBreakerYard, paintBreakerRoad, paintBreakerYard } from './breakerYard';
import { animateWater, SHORE_ROTATION, SWASH_WIDTH, waterRadii } from './water';

export interface Collider { x: number; z: number; r: number }

export interface World {
  group: THREE.Group;
  dispose(): void;
  sky: string;
  roadHalf: number;
  /** half the playfield side: the car is kept inside it */
  half: number;
  update(racer?: P2, lapSeconds?: number): void;
  colliders: Collider[];
  obstacleContact?: (x: number, z: number, heading: number, model: THREE.Object3D, steer: number) =>
    { nx: number; nz: number; depth: number } | undefined;
  roadAt(x: number, z: number): boolean;
  kerbAt(x: number, z: number): boolean;
  start: { x: number; z: number; heading: number };
  addSkid(x: number, z: number, angle: number, strength: number): void;
  clearSkid(): void;
  minimapPath: { x: number; z: number }[];
  track: { x: number; z: number }[];
  groundAt?: (x: number, z: number, heading: number, trackIdx?: number) => number;
  deckSurfaceAt?: (x: number, z: number) => number | undefined;
  trainSound?: RailSound;
  bridgeColliders?: Collider[];
}

type P2 = { x: number; z: number };

/** one unit box, shared by every batched prop in the file */
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);

/** One authored piece of planting. A grove is a stand with a dense middle and a
 *  ragged edge, a row is a line that follows the circuit for a stretch, a bed is
 *  a pile of rock, and open ground is nothing at all — negative space is part of
 *  the composition, not an oversight. */
export interface Dressing {
  /** stands of trees: [x, z, radius, count, palm?, scale?] */
  groves?: { x: number; z: number; r: number; n: number; palm?: boolean; scale?: number }[];
  /** a row that hugs the circuit, centred on the track point nearest `near` */
  rows?: { near: [number, number]; metres: number; side: number; offset: number;
    step: number; palm?: boolean; scale?: number }[];
  /** rock as a bed rather than as noise */
  beds?: { x: number; z: number; r: number; n: number; scale?: number }[];
  /** ground the map keeps clear of every prop */
  open?: { x: number; z: number; r: number }[];
}

export interface MapDef {
  id: string;
  name: string;
  ctrl: [number, number][];
  roadHalf: number;
  smooth?: boolean;
  palette: {
    grass: string; tones: [string, string, string, string, string];
    bladeA: string; bladeB: string;
    sand: string; water: string; waterLt: string;
    shoulder: string; asphalt: string; grainA: string; grainB: string;
    line: string; kerbA: string; kerbB: string;
  };
  lake?: { x: number; z: number; rx: number; rz: number };
  /** more water than the one lake above: each is painted as its own shore */
  lakes?: { x: number; z: number; rx: number; rz: number }[];
  /** playfield side in units; the ground texture grows to match. Default 172 */
  world?: number;
  /** metres of painted ground past the playfield on each side (default 4), for
      water that runs off the edge: the zoomed-out camera sees its far shore */
  groundPad?: number;
  tint?: string;
  trees?: 'pine' | 'palm' | 'mixed' | 'sakura';
  town?: [number, number][];
  props?: { trees: number; rocks: number; buildings: number; lampStride: number; rockScale: number };
  density?: number;
  buildingScale?: number;
  sky?: string;
  petals?: boolean;
  snow?: boolean;
  snowGear?: boolean;
  grandstands?: boolean;
  armco?: boolean;
  /** white and red kerbs give way to flag green and yellow through the
   *  corners, and the tight ones get a painted gravel apron behind them */
  flagKerbs?: boolean;
  /** a line of tyres along each lakeshore the circuit runs close to */
  shoreBarriers?: boolean;
  /** the tree scatter gathers into groves instead of even noise */
  groves?: boolean;
  /** mown grass in broad diagonal bands, under the lake and road paint */
  mown?: boolean;
  /** rust-red laterite blotches through the infield grass */
  redEarth?: boolean;
  ferris?: { x: number; z: number; rot: number; scale: number };
  torii?: { x: number; z: number; rot: number; scale: number };
  pagoda?: { x: number; z: number; rot: number; scale: number };
  pondBridge?: boolean;
  fuji?: { x: number; z: number; scale: number };
  overpass?: boolean;
  /** where the planting, the rows and the empty ground go */
  dressing?: Dressing;
  /** reeds and a foam line at the waterline of every lake on the map */
  shoreReeds?: boolean;
  /** saltmarsh: reed belts and pale salt pans spread out from the water */
  marsh?: boolean;
  /** desert wind ripples combed through the sand, all one way */
  windRipples?: boolean;
  /** a timber jetty out over the lake */
  jetty?: { x: number; z: number; rot: number; len: number };
  /** put the start line on the track point nearest here instead of the straightest stretch */
  startNear?: [number, number];
  /** flat-topped rock plateaus standing out in the desert */
  mesas?: { x: number; z: number; r: number; h: number; rot: number }[];
  rockArch?: { near: [number, number] };
  /** cactus families, with optional saguaro anchors */
  cacti?: { x: number; z: number; rot: number; scale: number; saguaro?: boolean }[];
  /** saltmarsh: a working quay of creosote mooring posts with cream caps
   *  marching through the shallows of the lake shore the circuit runs beside */
  pylonWall?: boolean;
  /** Saltmarsh Coast's hand-placed hamlet, harbour and marsh life */
  coastQuirks?: boolean;
  /** fence lines that close a gap between two branches of the circuit, as
   *  centreline points (x1, z1, x2, z2); the wall stops short of both roads */
  fences?: [number, number, number, number][];
}

const frostbiteFishingHoles: [number, number][] = [[-7, -5.8], [0, -6.9]];

function frostbiteHeight(x: number, z: number) {
  const t = Math.max(0, 1 - ((x + 46) / 22) ** 2 - ((z - 19) / 19) ** 2);
  return 2.6 * t * t;
}

export const MAPS: MapDef[] = [
  {
    id: 'coast', name: 'Saltmarsh Coast', roadHalf: 4.4,
    /* A coastal circuit: the pit straight runs up the beach with the sea a few
       metres off the right-hand kerb, a harbour hairpin turns it round under
       the fishing hamlet at the north-east end, and the quay road runs back
       west past the cottages. The bottom straight is broken by a chicane, so
       the lap has two real stops: the hairpin and the chicane. */
    ctrl: [
      [59.5, 19], [59, 8], [59.6, -2], [61.5, -12], [64.5, -22], [68, -31], [70.5, -39.5],
      [71.5, -47.5], [68.5, -55], [61, -58.5], [54, -55.5], [51, -48], [50.5, -41.5],
      [47.5, -36.5], [41, -33.5], [32, -32.5], [23.5, -29.5], [17, -23], [15, -10],
      [12, 4], [4, 15], [-9, 20], [-21, 20], [-32, 16.5], [-41, 16],
      [-51.4, 18.6], [-59, 26.3], [-61.8, 36.7], [-59, 47.1], [-51.4, 54.7], [-41, 57.5],
      [-27, 57.5], [-14, 57.5], [-6, 56], [0, 53], [6, 52.5], [12, 54.5], [19, 57.5],
      [31.2, 57.5], [42.2, 55.1], [51.2, 48.1], [56.5, 40], [59.5, 30]],
    palette: {
      grass: '#4f7c46', tones: ['#5b8c4e', '#3d6636', '#6fa05d', '#33582f', '#7fb367'],
      bladeA: '#8cc274', bladeB: '#356031',
      sand: '#c9bd8b', water: '#2f6f86', waterLt: 'rgba(96,170,186,0.55)',
      shoulder: '#8e7659', asphalt: '#3d454d', grainA: '#66717a', grainB: '#29343b',
      line: '#eae3c4', kerbA: '#e9deb4', kerbB: '#397884',
    },
    // the open sea down the east side, its waterline 8 m off the pit straight
    lake: { x: 92, z: -22, rx: 20, rz: 54 },
    // the sea reaches x 118, past the 86 m edge: paint out to its far shore
    groundPad: 36,
    // and the harbour basin the hairpin wraps round, joining it at the point
    lakes: [{ x: 58, z: -75.5, rx: 20, rz: 9 }],
    trees: 'mixed', density: 1,
    props: { trees: 280, rocks: 58, buildings: 15, lampStride: 58, rockScale: 1 },
    /* The hamlet faces the water: a row of cottages along the inside of the
       pit straight, opposite the beach, a terrace on the quay above the
       hairpin exit, and a back lane south of the quay road. Every one stands
       just clear of the verge, close enough to fill the racing camera's frame. */
    town: [
      [47.5, 7], [48, -2.1], [49.5, -11], [51.8, -20.2],
      [39.2, -45], [31, -44.5], [22, -42],
      [38, -21.6], [30.5, -20.2],
    ],
    dressing: {
      rows: [
        // palms on the sand between the pit straight and the cottages
        { near: [59, 0], metres: 60, side: 1, offset: 7, step: 9, palm: true },
        // beach palms on the seaward verge into the hairpin
        { near: [69, -36], metres: 20, side: -1, offset: 6.5, step: 6, palm: true },
        // a pine screen on the inside of the quay road, the hamlet opposite
        { near: [38, -33], metres: 34, side: 1, offset: 7.5, step: 6.5 },
        // palms up the sandy rise on the descent, pines on the far side
        { near: [16, -14], metres: 30, side: -1, offset: 7, step: 6.5, palm: true },
        { near: [15, -8], metres: 30, side: 1, offset: 8, step: 7 },
        // corner-entry pines into the west carousel
        { near: [-58, 30], metres: 36, side: -1, offset: 8, step: 6.5, scale: 1.1 },
        // the windbreak along the bottom straight: a rank on the outside, and
        // trees marking each side of the chicane so its entry reads at speed
        { near: [-26, 57.5], metres: 34, side: -1, offset: 7.5, step: 6.5, scale: 1.2 },
        { near: [-22, 57.5], metres: 26, side: 1, offset: 8.5, step: 7, scale: 1.1 },
        { near: [3, 52.5], metres: 26, side: -1, offset: 7, step: 6 },
        { near: [26, 57.5], metres: 24, side: -1, offset: 7.5, step: 6.5, scale: 1.2 },
        { near: [26, 57.5], metres: 24, side: 1, offset: 8.5, step: 7, scale: 1.1 },
      ],
      groves: [
        { x: 30, z: -61, r: 12, n: 16 },                        // the ridge behind the hamlet
        { x: 6, z: -58, r: 13, n: 14 },                         // north-west shoulder
        { x: 76, z: 50, r: 9, n: 8 },                           // the east wood, past the beach
        { x: 70, z: 66, r: 12, n: 12 },                         // closes the south-east corner
        { x: -76, z: 44, r: 11, n: 11 },                        // the west treeline
        { x: -74, z: -52, r: 9, n: 9 },                         // and its north end
        { x: -6, z: -36, r: 9, n: 8 },                          // behind the descent
        { x: 10, z: -44, r: 7, n: 6, palm: true, scale: 1.05 }, // palms above the quay
        { x: 2, z: -18, r: 5, n: 5 },                           // pines behind the exit palms
      ],
      beds: [
        { x: 44, z: -62, r: 5, n: 6, scale: 1.4 },   // the breakwater stones at the harbour mouth
        { x: 8, z: 40, r: 8, n: 5, scale: 1.2 },
        { x: -34, z: 66, r: 9, n: 5 },
      ],
      /* The salt flat is the composition: pans and reed channels in the open
         ground the circuit curls round, deliberately bare of trees. */
      open: [
        { x: -40, z: 37, r: 7 },
        { x: -72, z: -28, r: 18 },
        { x: -30, z: -52, r: 16 },
        { x: -22, z: -10, r: 14 },
        { x: 36, z: 28, r: 12 },
        { x: -20, z: 76, r: 10 },
      ],
    },
    // the jetty walks out from the beach opposite the cottages, in plain view
    jetty: { x: 67.5, z: -6, rot: Math.PI / 2 + 0.3, len: 10 },
    // the line sits on the beach straight, the sea beside the grid
    startNear: [59.3, 5],
    shoreReeds: true,
    marsh: true,
    pylonWall: true,
    coastQuirks: true,
  },
  {
    id: 'alpine', name: 'Frostbite Pass', roadHalf: 4.2, smooth: true,
    ctrl: [
      [-50, 4], [-43, 21], [-34, 28], [-23, 27], [-14, 31], [-5, 40],
      [8, 43], [28, 38], [46, 28], [58, 10],
      [58, -10], [50, -30], [34, -44], [12, -50],
      [-8, -48], [-14, -43], [-15, -36], [-10, -31], [0, -29], [10, -29],
      [19, -28], [26, -24], [29, -19], [28, -15], [21, -12], [9, -11],
      [-3, -11], [-15, -12], [-23, -14], [-27, -15], [-36, -19], [-44, -24],
      [-49, -18], [-52, -8],
    ],
    palette: {
      grass: '#dfe6ea', tones: ['#eef3f6', '#c9d5dc', '#f7fafc', '#b6c6d0', '#ffffff'],
      bladeA: '#ffffff', bladeB: '#a9bcc8',
      sand: '#b9c6cd', water: '#8fc9dc', waterLt: 'rgba(205,240,248,0.65)',
      shoulder: '#a3b8ca', asphalt: '#414e63', grainA: '#67788b', grainB: '#2a3446',
      line: '#e4f5ff', kerbA: '#eef9ff', kerbB: '#527bc3',
    },
    lake: { x: 7, z: 7, rx: 17, rz: 9 },
    trees: 'pine', density: 1.0, tint: '#f3fbff', snow: true, snowGear: true,
    props: { trees: 230, rocks: 44, buildings: 0, lampStride: 46, rockScale: 1.2 },
    // Frostbite Pass doubles back on itself three times: 18.2 m, 20.4 m and
    // 28.6 m apart. A car can cross a gap up to twice the off-road tolerance
    // (2 x 18.2 m) without ever leaving the road's shadow, and each crossing
    // skips 71 m to 152 m of the lap, so snow fences close all three
    fences: [
      [-1.6, -29.2, -3.1, -11],
      [24.7, -47.6, 18.3, -28.2],
      [57.4, -12.6, 29.1, -16.9],
    ],
    town: [],
    sky: '#cfe4f2',
    /* Frostbite is a pass between two walls of pine. The trees answer the
       corners, not the tarmac: a dense cluster stands at every bend entry and
       on the outside of every wall, the straights are left open so the road
       reads, and the frozen lake gets a pine crescent on its far rim so the
       ice is framed like a picture instead of sitting in dead ground. The
       high ground stays open snow, because an open snowfield is what the map
       is. */
    dressing: {
      rows: [
        // the north sweep, clustered at the two bend entries, gap on the straight
        { near: [-14, 31], metres: 26, side: -1, offset: 7.5, step: 5 },
        { near: [38, 34], metres: 26, side: -1, offset: 7.5, step: 5 },
        // the east wall: two overlapping lines so it reads as a wall, not a dotted row
        { near: [57, 6], metres: 54, side: -1, offset: 7, step: 5.5 },
        { near: [55, 2], metres: 44, side: -1, offset: 9.5, step: 6.5 },
        // the west corner and the run down to it
        { near: [-49, 3], metres: 22, side: -1, offset: 7, step: 5 },
        { near: [-40, 22], metres: 44, side: -1, offset: 7.5, step: 6 },
        // the top hairpin, both ends of it
        { near: [34, -44], metres: 48, side: -1, offset: 7.5, step: 6.5 },
        { near: [46, -34], metres: 20, side: -1, offset: 7.5, step: 5 },
        // the switchback wall with its entry
        { near: [-24, -46], metres: 54, side: -1, offset: 7.5, step: 6 },
        { near: [-6, -49], metres: 18, side: -1, offset: 7.5, step: 5 },
        // the inner chicane, trees on the outside of each flick
        { near: [10, -32], metres: 20, side: -1, offset: 7, step: 5 },
        { near: [32, -21], metres: 18, side: -1, offset: 7, step: 5 },
        // the lake straight runs open: the pines are on the far rim of the
        // lake, in the crescent below, not marching along the road
      ],
      groves: [
        { x: 6, z: -62, r: 16, n: 22 },      // the wood in the south bowl
        { x: 18, z: -70, r: 11, n: 12 },     // its far edge, clear of the lift
        { x: -66, z: 16, r: 13, n: 14 },     // the west wood
        { x: 14, z: 62, r: 14, n: 16 },      // the run-out
        { x: 24, z: 20, r: 7, n: 8 },        // the pocket inside the last switchback
        { x: -6, z: -24, r: 6, n: 6 },       // a stand between the folds
        { x: 34, z: 24, r: 8, n: 11 },       // the north-east pocket
        { x: -20, z: -32, r: 8, n: 9 },      // the fold west of the switchbacks
        { x: -58, z: -30, r: 9, n: 12 },     // the wood behind the last corner
        { x: 31, z: 10, r: 7, n: 9 },        // the mid-field pocket east of the lake
        { x: -32, z: 12, r: 8, n: 8 },       // the open ground west of the lake
        { x: -24, z: 15, r: 7, n: 8 },       // the stand inside the downhill kink
        { x: -38, z: 38, r: 7, n: 8 },       // closes the north-west quarter
        // the pine crescent on the lake's far rim: dense at the flanks, a thin
        // line of tall ones behind the middle so the ice keeps its sightline
        { x: -17, z: 16, r: 5.5, n: 9 },      // west flank of the crescent, behind the ice camp
        { x: 16, z: 13, r: 6.5, n: 10 },
        { x: -3, z: 18, r: 5, n: 4, scale: 1.15 },
        { x: 18, z: 4, r: 5, n: 6 },
        { x: -15, z: 5, r: 4.5, n: 5 },
      ],
      beds: [
        { x: -2, z: -20, r: 7, n: 5, scale: 1.5 },   // boulders at the switchback
        { x: 20, z: 2, r: 8, n: 6, scale: 1.3 },
        { x: -50, z: 2, r: 6, n: 4, scale: 1.4 },
        { x: 52, z: -34, r: 7, n: 5, scale: 1.6 },
        { x: -34, z: -24, r: 6, n: 4, scale: 1.3 },  // rocks in the west fold
      ],
      open: [
        { x: -38, z: -66, r: 18 },    // the high snowfield, nothing on it
        { x: 64, z: 46, r: 16 },
        { x: -30, z: 56, r: 14 },
        { x: 33, z: -5, r: 5 },
        { x: 35, z: 34, r: 8 },
      ],
    },
  },
  {
    id: 'sakura', name: 'Sakura Circuit', roadHalf: 4.2, smooth: true,
    ctrl: [
      [-14, -14], [0, 0], [14, 14], [27, 26], [38, 34], [51, 39], [64, 40],
      [74, 35], [77, 26], [73, 17], [64, 13], [54, 13],
      [46, 11], [41, 5], [40, -4], [40, -14], [38, -23], [31, -27], [22, -23],
      [14, -14], [0, 0], [-14, 14], [-30, 29], [-44, 40], [-56, 41], [-66, 34],
      [-70, 22], [-64, 11], [-51, 4], [-44, -5], [-47, -16], [-51, -27],
      [-45, -39], [-34, -42], [-23, -33],
    ],
    palette: {
      grass: '#315b42', tones: ['#3c6e4e', '#244632', '#4c825f', '#1b3727', '#5d9572'],
      bladeA: '#7fb38a', bladeB: '#1c3a29',
      sand: '#b9b08c', water: '#2b6f72', waterLt: 'rgba(110,190,185,0.5)',
      shoulder: '#855a6f', asphalt: '#453a4b', grainA: '#65546c', grainB: '#302733',
      line: '#ffe3eb', kerbA: '#ffdce7', kerbB: '#a54f77',
    },
    lake: { x: 37, z: -39, rx: 9, rz: 6 },
    trees: 'sakura', density: 1.15, tint: '#ffe2ef', petals: true,
    props: { trees: 190, rocks: 38, buildings: 0, lampStride: 42, rockScale: 1.1 },
    town: [],
    sky: '#9fbea7',
    ferris: { x: -32, z: 46, rot: 0.25, scale: 1.15 },
    torii: { x: 38, z: 34, rot: Math.PI / 2 - Math.atan2(13, 24), scale: 1.1 },
    pagoda: { x: 64, z: 27, rot: 0.12, scale: 0.8 },
    pondBridge: true,
    overpass: true,
    shoreReeds: true,
    dressing: {
      rows: [
        { near: [-47, -14], metres: 64, side: 1, offset: 7.3, step: 6.5 },
        { near: [36, 33], metres: 48, side: -1, offset: 7.5, step: 6 },
        { near: [50, 12], metres: 50, side: 1, offset: 8.5, step: 7 },
        { near: [-31, 31], metres: 30, side: 1, offset: 7.5, step: 6.5 },
      ],
      groves: [
        { x: -58, z: -42, r: 12, n: 14 },
        { x: 58, z: -42, r: 12, n: 14 },
        { x: -58, z: 42, r: 12, n: 14 },
        { x: 58, z: 42, r: 13, n: 15 },
        { x: -34, z: 14, r: 9, n: 10 },
        { x: 34, z: -14, r: 9, n: 10 },
        { x: 2, z: -62, r: 10, n: 11 },
        { x: -4, z: 62, r: 10, n: 11 },
      ],
      beds: [
        { x: 22, z: -18, r: 6, n: 4, scale: 1.3 },
        { x: -20, z: 24, r: 6, n: 4 },
        { x: 62, z: 16, r: 5, n: 3, scale: 1.1 },
      ],
      open: [
        { x: 37, z: -39, r: 13 },  // the pond and its shore
        { x: 64, z: 27, r: 8 },    // the pagoda court
        { x: -32, z: 46, r: 8 },   // the ferris wheel plaza
        { x: 38, z: 34, r: 9 },    // the gate and its posts
        { x: -16, z: 6, r: 12 },    // the infield of the crossing
      ],
    },
  },
  {
    id: 'mesa', name: 'Mirage Mesa', roadHalf: 3.7, smooth: true,
    // A desert serpentine with room to breathe: four lanes 21.7 m apart, one
    // shallow rounded gate per lane (a ~55 m run-up per swing, so the gates
    // flow instead of pinching), two hairpins at the east end and a single 15 m
    // carousel closing the loop down the west edge, 401 m around. Every
    // non-adjacent part of the loop stays 18 m clear, where the six-lane layout
    // this replaced closed to 8 m at the hairpin bulges and read as crossovers.
    ctrl: [
      [4.36, -33.49], [10.34, -33.37], [13.32, -33.1], [19.3, -32.64], [25.28, -32.54], [28.52, -32.04],
      [31.47, -30.59], [33.85, -28.33], [35.45, -25.46], [36.11, -22.24], [35.78, -18.97], [34.48, -15.95],
      [32.34, -13.46], [29.55, -11.72], [26.37, -10.9], [22.35, -10.95], [19.42, -11.57], [16.49, -12.77],
      [10.64, -14.66], [7.71, -13.97], [4.78, -12.05], [1.85, -9.64], [-1.07, -7.72], [-6.93, -7.62],
      [-9.86, -8.92], [-15.71, -10.74], [-20.82, -10.62], [-23.9, -9.48], [-26.5, -7.47], [-28.38, -4.78],
      [-29.36, -1.64], [-29.36, 1.64], [-28.38, 4.78], [-26.5, 7.47], [-23.9, 9.48], [-20.82, 10.62],
      [-18.64, 10.85], [-12.78, 11.3], [-9.86, 12.05], [-4, 13.22], [-1.07, 12.79], [1.85, 11.6],
      [4.78, 10.09], [10.64, 8.47], [13.57, 8.83], [16.49, 9.64], [22.35, 10.78], [27.46, 11.07],
      [30.54, 12.21], [33.14, 14.22], [35.01, 16.91], [36, 20.05], [36, 23.33], [35.01, 26.47],
      [33.14, 29.16], [30.54, 31.17], [27.46, 32.31], [25.28, 32.54], [19.3, 32.3], [16.31, 31.84],
      [13.32, 31.2], [10.34, 30.57], [4.36, 30.29], [1.37, 30.9], [-1.62, 31.94], [-4.6, 33.13],
      [-7.59, 34.17], [-13.57, 34.88], [-16.56, 34.5], [-19.54, 33.87], [-22.53, 33.23], [-28.51, 32.57],
      [-33.75, 32.54], [-37.52, 32.46], [-40.48, 31.87], [-43.27, 30.72], [-45.79, 29.04], [-47.92, 26.9],
      [-49.6, 24.39], [-50.76, 21.6], [-51.35, 18.63], [-51.42, 17.12], [-51.42, 14.01], [-51.42, 10.9],
      [-51.42, 7.78], [-51.42, 4.67], [-51.42, 1.56], [-51.42, -1.56], [-51.42, -4.67], [-51.42, -7.78],
      [-51.42, -10.9], [-51.42, -14.01], [-51.35, -18.63], [-50.76, -21.6], [-49.6, -24.39], [-47.92, -26.9],
      [-45.79, -29.04], [-43.27, -30.72], [-40.48, -31.87], [-37.52, -32.46], [-33.75, -32.54], [-28.51, -32.52],
      [-22.53, -32.24], [-19.54, -31.97], [-13.57, -31.55], [-7.59, -31.85], [-4.6, -32.28],
    ],
    palette: {
      grass: '#c2a06a', tones: ['#cdad74', '#b08f5c', '#dcc191', '#9c7c4e', '#e6cfa2'],
      bladeA: '#d8c48d', bladeB: '#a8823f',
      sand: '#e0c894', water: '#3f8fa0', waterLt: 'rgba(120,190,190,0.5)',
      shoulder: '#a76547', asphalt: '#4d3c35', grainA: '#776052', grainB: '#352822',
      line: '#ffe1a7', kerbA: '#f2bc76', kerbB: '#ad5338',
    },
    trees: 'palm', density: 0.9, windRipples: true,
    props: { trees: 170, rocks: 76, buildings: 0, lampStride: 52, rockScale: 1.4 },
    town: [],
    sky: '#e8c49a',
    rockArch: { near: [-25, -32.4] },
    mesas: [
      { x: -63.8, z: -17, r: 4.8, h: 5.7, rot: 0.3 },  // west carousel
      { x: 35, z: 0, r: 3.8, h: 4.8, rot: -0.4 },     // east hairpin pocket
      { x: -19, z: 0, r: 1.45, h: 9.1, rot: 0.2 },   // middle hairpin spires
      { x: -15.1, z: 1, r: 1.15, h: 4.3, rot: -0.5 },
      { x: -16.4, z: -2.2, r: 0.85, h: 3.4, rot: 0.7 },
    ],
    cacti: [
      { x: -62.6, z: 1, rot: 0.4, scale: 1.15 },
      { x: -63.4, z: 4, rot: 2.1, scale: 0.9 },
      { x: -64.8, z: 3, rot: 1.2, scale: 1.35 },
      { x: -62.5, z: 7, rot: 3.4, scale: 1.05 },
      { x: 26, z: 44, rot: 1.7, scale: 1.1, saguaro: true },
      { x: 29, z: 45, rot: 0.2, scale: 0.85 },
      { x: 32, z: 44, rot: 2.6, scale: 1.25, saguaro: true },
      { x: 34, z: 43, rot: 3.9, scale: 0.95 },
      { x: 11, z: -45, rot: 0.7, scale: 1.2, saguaro: true },
      { x: 15, z: -44, rot: 2.9, scale: 0.9 },
      { x: 17, z: -46, rot: 1.4, scale: 1.25, saguaro: true },
      { x: 19, z: -45, rot: 2.2, scale: 1.0 },
    ],
    dressing: {
      rows: [
        { near: [-10, 34], metres: 54, side: -1, offset: 7.5, step: 8, palm: true },
      ],
      groves: [],
      beds: [
        { x: -38, z: -44, r: 5, n: 6, scale: 1.7 },
        { x: 47, z: 0, r: 6, n: 7, scale: 1.5 },
        { x: -54, z: 22, r: 8, n: 6, scale: 1.9 },
      ],
    },
  },
  {
    id: 'interlagos', name: 'Interlagos', roadHalf: 3.8, smooth: true,
    // The real Autódromo José Carlos Pace, from OpenStreetMap ways: 4.29 km of
    // survey centreline assembled, smoothed and fitted to 160 control points
    // with the tightest folds opened for the game's road width.
    world: 250,
    groundPad: 40,
    ctrl: [
      [-118.34, 69.83], [-119.11, 59.96], [-120.72, 50.12], [-121.73, 40.20], [-121.75, 30.24], [-120.50, 20.35], [-118.79, 10.53],
      [-116.71, 0.77], [-114.44, -8.93], [-114.21, -18.88], [-113.78, -28.81], [-110.93, -38.36], [-108.06, -47.91], [-105.30, -57.49],
      [-102.64, -67.10], [-100.08, -76.74], [-97.54, -86.38], [-95.00, -96.03], [-92.47, -105.67], [-89.93, -115.31], [-87.39, -124.96],
      [-84.85, -134.60], [-82.31, -144.25], [-79.77, -153.89], [-77.23, -163.53], [-74.69, -173.18], [-71.97, -182.77], [-64.77, -188.99],
      [-55.61, -185.43], [-47.11, -180.25], [-40.05, -173.25], [-32.72, -166.52], [-23.20, -165.56], [-14.57, -170.54], [-6.10, -175.80],
      [2.81, -180.20], [12.51, -182.35], [22.46, -182.14], [32.08, -179.61], [40.77, -174.79], [48.02, -167.98], [53.50, -159.69],
      [59.72, -152.21], [68.16, -147.13], [72.35, -138.92], [75.78, -129.66], [80.94, -121.13], [86.11, -112.60], [91.29, -104.08],
      [95.56, -95.22], [97.20, -85.38], [98.84, -75.54], [92.30, -68.07], [88.04, -59.91], [89.96, -50.13], [92.55, -40.49],
      [95.13, -30.86], [97.71, -21.23], [100.29, -11.60], [102.88, -1.97], [105.51, 7.65], [108.13, 17.27], [110.75, 26.90],
      [113.46, 36.49], [116.18, 46.09], [118.90, 55.68], [121.48, 65.31], [121.02, 75.16], [115.36, 83.09], [106.10, 86.55],
      [96.31, 88.42], [86.48, 90.13], [76.63, 91.65], [66.69, 91.92], [56.94, 89.95], [47.91, 85.78], [40.00, 79.74],
      [33.27, 72.39], [27.15, 64.52], [21.23, 56.50], [15.36, 48.43], [9.52, 40.36], [3.67, 32.28], [-2.16, 24.18],
      [-8.03, 16.12], [-13.96, 8.11], [-19.85, 0.06], [-25.74, -7.98], [-31.64, -16.03], [-37.01, -24.42], [-42.06, -33.02],
      [-50.55, -37.84], [-59.68, -41.60], [-69.07, -38.24], [-77.67, -33.68], [-84.00, -25.98], [-89.22, -17.60], [-92.94, -8.35],
      [-97.11, 0.65], [-98.62, 10.51], [-100.47, 20.31], [-101.90, 30.17], [-100.38, 39.79], [-91.75, 43.85], [-82.82, 39.71],
      [-74.78, 33.85], [-65.15, 31.91], [-56.20, 35.95], [-51.07, 44.34], [-51.80, 54.13], [-57.87, 61.96], [-64.98, 68.95],
      [-71.95, 76.09], [-78.43, 83.66], [-83.20, 92.38], [-85.60, 102.06], [-87.56, 111.83], [-88.07, 121.71], [-81.36, 128.52],
      [-72.48, 125.54], [-65.70, 118.23], [-59.19, 110.68], [-52.52, 103.26], [-45.09, 96.67], [-36.21, 92.19], [-26.45, 90.33],
      [-16.51, 90.65], [-7.04, 93.70], [1.22, 99.22], [7.73, 106.73], [13.22, 115.05], [18.56, 123.47], [23.87, 131.91],
      [29.15, 140.37], [34.43, 148.83], [39.53, 157.40], [42.60, 166.64], [37.13, 174.50], [28.11, 178.72], [18.79, 182.25],
      [9.40, 185.63], [-0.08, 188.70], [-9.99, 188.38], [-19.84, 186.80], [-29.65, 184.99], [-39.33, 182.68], [-48.66, 179.15],
      [-57.75, 175.05], [-66.77, 170.80], [-75.59, 166.16], [-83.82, 160.53], [-91.37, 154.04], [-97.76, 146.42], [-102.69, 137.77],
      [-105.94, 128.35], [-108.35, 118.68], [-110.43, 108.92], [-112.24, 99.12], [-114.10, 89.32], [-116.13, 79.56],
    ].map(([x, z]): [number, number] => [x * 0.62, z * 0.62]),
    palette: {
      grass: '#557a3a', tones: ['#608549', '#476b35', '#759a53', '#3a5b2c', '#8aad60'],
      bladeA: '#a9c76b', bladeB: '#36542c',
      sand: '#e0cb9a', water: '#1f6d84', waterLt: 'rgba(138,214,220,0.52)',
      shoulder: '#805543', asphalt: '#383f40', grainA: '#596360', grainB: '#262e31',
      line: '#f2eed6', kerbA: '#eacc60', kerbB: '#338654',
    },
    // The big lake meets the Descida do Lago and the opposite straight;
    // the smaller lakes mark Junção and the run out of the Senna S.
    lakes: [
      { x: -23, z: -55, rx: 30, rz: 26 },
      { x: 39, z: -52, rx: 14, rz: 11 },
      { x: 64, z: 76, rx: 15, rz: 12 },
    ],
    jetty: { x: -17, z: -27, rot: -2.93, len: 9 },
    trees: 'palm', density: 1.05, tint: '#ffeccb',
    props: { trees: 500, rocks: 120, buildings: 8, lampStride: 30, rockScale: 1.2 },
    // the pit block on the inside of the main straight, facing the stands
    town: [
      [47, -15], [49, -6.5], [51.5, 2.3], [54, 11],
      [56.5, 19.5], [59, 28], [61.5, 36.5], [64, 43],
    ],
    sky: '#63754f',
    grandstands: true,
    armco: true,
    flagKerbs: true,
    shoreBarriers: true,
    groves: true,
    mown: true,
    redEarth: true,
    dressing: {
      rows: [
        { near: [66, 10], metres: 68, side: -1, offset: 7.5, step: 5.5, palm: true },
        { near: [45, 56], metres: 38, side: -1, offset: 8.5, step: 5.5, palm: true },
        { near: [-61, -50], metres: 80, side: 1, offset: 8, step: 5.5, palm: true },
        { near: [-63, 86], metres: 49, side: 1, offset: 8.5, step: 6, palm: true },
      ],
      groves: [
        { x: -11, z: -26, r: 4.5, n: 7, palm: true },
        { x: -43, z: -81, r: 5, n: 6, palm: true },
        { x: 36, z: -67, r: 5, n: 5, palm: true },
        { x: 40, z: -37, r: 4.5, n: 5, palm: true },
        { x: 73, z: 66, r: 4.5, n: 6, palm: true },
      ],
      open: [
        { x: -10, z: -41, r: 12 },
        { x: 18, z: 37, r: 15 },
      ],
    },
  },
  lastTrainMap,
  {
    id: 'breaker', name: 'Breaker Yard', roadHalf: 4.3,
    world: 196, groundPad: 18, startNear: [-61, 32], sky: '#c2a28a',
    ctrl: [
      [-61, 36], [-61, 18], [-63, 0], [-64, -17], [-58, -35], [-45, -46],
      [-32, -47], [-21, -41], [-11, -41], [0, -49], [12, -51], [23, -44],
      [33, -39], [44, -38], [59, -33], [72, -22], [81, -7], [83, 9],
      [79, 25], [70, 39], [57, 49], [41, 54], [24, 55], [8, 53],
      [-10, 51], [-28, 54], [-45, 54], [-55, 48],
    ],
    palette: {
      grass: '#636763', tones: ['#6a706c', '#545a59', '#757773', '#5d605e', '#83847b'],
      bladeA: '#8a8a7d', bladeB: '#4d5554',
      sand: '#9b8c78', water: '#355a60', waterLt: 'rgba(142,177,167,0.45)',
      shoulder: '#8d8c83', asphalt: '#383e43', grainA: '#555e61', grainB: '#272e33',
      line: '#d9c3a0', kerbA: '#d98457', kerbB: '#43859b',
    },
    dressing: { groves: [] },
    props: { trees: 0, rocks: 0, buildings: 0, lampStride: 1000, rockScale: 1 },
  },
];

// Fill long polygon edges with points so roadAt/minimap see the whole straight.
function densify(pts: P2[], maxStep = 0.55): P2[] {
  const out: P2[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    const n = Math.max(1, Math.ceil(d / maxStep));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
    }
  }
  return out;
}

function sampleTrack(ctrl: [number, number][], smooth = true): P2[] {
  if (smooth) {
    const curve = new THREE.CatmullRomCurve3(
      ctrl.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'catmullrom', 0.5,
    );
    return curve.getPoints(900).map((p) => ({ x: p.x, z: p.z }));
  }
  // Polygon with filleted corners: keeps the hard layout while giving the
  // kerb offset a radius to work with.
  const n = ctrl.length;
  const r = 4.5;
  const out: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = ctrl[(i - 1 + n) % n], b = ctrl[i], c = ctrl[(i + 1) % n];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    const lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const p1 = { x: b[0] + ((a[0] - b[0]) / la) * r, z: b[1] + ((a[1] - b[1]) / la) * r };
    const p2 = { x: b[0] + ((c[0] - b[0]) / lc) * r, z: b[1] + ((c[1] - b[1]) / lc) * r };
    out.push(p1);
    for (let k = 1; k <= 6; k++) {
      const t = k / 6;
      const u = 1 - t;
      out.push({
        x: u * u * p1.x + 2 * u * t * b[0] + t * t * p2.x,
        z: u * u * p1.z + 2 * u * t * b[1] + t * t * p2.z,
      });
    }
  }
  return densify(out);
}

function startIndex(track: P2[], map: MapDef): number {
  if (!map.startNear) return straightestIndex(track, map.overpass ? 46 : 0);
  const [x, z] = map.startNear;
  let best = 0;
  track.forEach((p, i) => {
    const b = track[best];
    if ((p.x - x) ** 2 + (p.z - z) ** 2 < (b.x - x) ** 2 + (b.z - z) ** 2) best = i;
  });
  return best;
}

// Pick the straightest stretch, away from self-crossings, for the start line.
function straightestIndex(track: P2[], minOriginDist = 0): number {
  const n = track.length;
  const win = n > 300 ? 16 : 4;
  const avoid = Math.max(24, Math.round(n * 0.08));
  let best = Math.floor(n / 3), bestScore = -Infinity;
  for (let i = 0; i < n; i += 2) {
    const b = track[i];
    if (Math.hypot(b.x, b.z) < minOriginDist) continue;
    const a = track[(i - win + n) % n];
    const c = track[(i + win) % n];
    const v1x = b.x - a.x, v1z = b.z - a.z;
    const v2x = c.x - b.x, v2z = c.z - b.z;
    const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
    const dot = (v1x * v2x + v1z * v2z) / (l1 * l2);
    const span = Math.hypot(c.x - a.x, c.z - a.z);
    const score = dot * 100 + span;
    if (score <= bestScore) continue;
    let crossing = false;
    for (let k = 0; k < n; k += 4) {
      /* the loop is closed, so a k just past the seam and an i just before it
         are the same stretch of road, not a foreign lane — the gap has to be
         measured around the wrap or a straight that straddles the seam
         (Mesa's start straight) marks itself as a crossing */
      const sep = Math.min(Math.abs(k - i), n - Math.abs(k - i));
      if (sep < avoid) continue;
      const p = track[k];
      if ((p.x - b.x) ** 2 + (p.z - b.z) ** 2 < 14 * 14) { crossing = true; break; }
    }
    if (crossing) continue;
    bestScore = score;
    best = i;
  }
  return best;
}

function trackStart(track: P2[], si: number) {
  const ahead = track.length > 300 ? 8 : 3;
  const s0 = track[si], s1 = track[(si + ahead) % track.length];
  return { x: s0.x, z: s0.z, heading: Math.atan2(-(s1.x - s0.x), -(s1.z - s0.z)) };
}

export function trackLayouts(): Record<string, string> {
  return Object.fromEntries(MAPS.map((map) => {
    const track = sampleTrack(map.ctrl, map.smooth !== false);
    const start = trackStart(track, startIndex(track, map));
    return [map.id, layoutId(map.roadHalf, start, track.map(({ x, z }) => [x, z]))];
  }));
}

function offsetPath(pts: P2[], dist: number): P2[] {
  return pts.map((p, i) => {
    const a = pts[(i - 1 + pts.length) % pts.length];
    const b = pts[(i + 1) % pts.length];
    const dx = b.x - a.x, dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    return { x: p.x + (dz / len) * dist, z: p.z - (dx / len) * dist };
  });
}

/** Signed turn at a centreline point: positive turns one way, negative the
 *  other, and the sign is what picks the outside of a corner. */
function curvature(track: P2[], i: number): number {
  const n = track.length;
  const a = track[(i - 8 + n) % n], b = track[i], c = track[(i + 8) % n];
  const v1x = b.x - a.x, v1z = b.z - a.z, v2x = c.x - b.x, v2z = c.z - b.z;
  const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
  return (v1x * v2z - v1z * v2x) / (l1 * l2);
}

/** A point `dist` metres off the centreline at `i`, positive to the left. */
function edgeAt(track: P2[], i: number, dist: number): P2 {
  const n = track.length;
  const a = track[(i - 3 + n) % n], b = track[(i + 3) % n];
  const dx = b.x - a.x, dz = b.z - a.z;
  const len = Math.hypot(dx, dz) || 1;
  return { x: track[i].x + (dz / len) * dist, z: track[i].z - (dx / len) * dist };
}

function strokeGroundPath(HALF_G: number, PPU: number, ctx: CanvasRenderingContext2D, pts: P2[], color: string, width: number,
  close = true) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = (p.x + HALF_G) * PPU, y = (p.z + HALF_G) * PPU;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  if (close) ctx.closePath();
  ctx.stroke();
}

function dottedGroundPath(HALF_G: number, PPU: number, ctx: CanvasRenderingContext2D, pts: P2[], color: string, width: number, on: number, off: number,
  close = true) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash([on, off]);
  ctx.lineCap = 'butt';
  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = (p.x + HALF_G) * PPU, y = (p.z + HALF_G) * PPU;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  if (close) ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function paintGround(track: P2[], map: MapDef, elevated: (i: number) => boolean, nearRoad: ReturnType<typeof indexTrackPoints>,
  ROAD_HALF: number, GX: number, PX: number, waterMask: CanvasRenderingContext2D | undefined, runoff?: P2[][]): HTMLCanvasElement {
  const HALF_G = GX / 2, PPU = PX / GX;
  const strokePath = strokeGroundPath.bind(null, HALF_G, PPU);
  const dotted = dottedGroundPath.bind(null, HALF_G, PPU);
  const cv = document.createElement('canvas');
  cv.width = cv.height = PX;
  const g = cv.getContext('2d')!;

  const rnd = mulberry(1337);
  // a map with several water bodies, or one that asks for a coast, gets the
  // shoreline pass; every other map with a single lake keeps the flat disc
  const shoreDetail = (map.lakes?.length ?? 0) > 0 || !!map.shoreReeds;

  g.fillStyle = map.palette.grass;
  g.fillRect(0, 0, PX, PX);
  paintTerrain(g, PX, PPU, map.id);
  if (map.id === LAST_TRAIN_ID) paintPassGround(g, PX, PPU);
  if (map.id === 'breaker') paintBreakerYard(g, HALF_G, PPU);

  const tones = map.palette.tones;
  for (let i = 0; i < 42000; i++) {
    const x = (rnd() * PX) | 0, y = (rnd() * PX) | 0;
    g.fillStyle = tones[(rnd() * tones.length) | 0];
    g.globalAlpha = 0.55 + rnd() * 0.45;
    g.fillRect(x, y, 2, 2);
  }
  g.globalAlpha = 1;

  for (let i = 0; i < 3000; i++) {
    const x = (rnd() * PX) | 0, y = (rnd() * PX) | 0;
    g.fillStyle = rnd() > 0.6 ? map.palette.bladeA : map.palette.bladeB;
    g.globalAlpha = 0.6 + rnd() * 0.4;
    g.fillRect(x, y, 1, 2);
  }
  g.globalAlpha = 1;

  /* Mown grass: a park circuit is a kept lawn, and a kept lawn is striped. Two
     tones of broad diagonal band under everything else, which gives a field of
     this size some structure from above. */
  if (map.mown) {
    g.save();
    g.translate(PX / 2, PX / 2);
    g.rotate(0.62);
    const band = 13 * PPU;
    g.fillStyle = 'rgba(28,52,16,0.075)';
    for (let x = -PX; x < PX; x += band * 2) g.fillRect(x, -PX, band, PX * 2);
    g.fillStyle = 'rgba(255,240,190,0.045)';
    for (let x = -PX + band; x < PX; x += band * 2) g.fillRect(x, -PX, band, PX * 2);
    g.restore();
  }

  /* Red earth: the park at Interlagos weeds through to the laterite under it,
     so the infield is green and rust, not green. Broad blotches of iron-red
     clay, kept off the tarmac and out of the lakes. */
  if (map.redEarth) {
    const water = [map.lake, ...(map.lakes ?? [])].filter((l) => !!l);
    const laid: { x: number; z: number }[] = [];
    for (let i = 0; i < 900 && laid.length < 150; i++) {
      const wx = -HALF_G + rnd() * 2 * HALF_G;
      const wz = -HALF_G + rnd() * 2 * HALF_G;
      const rx = (9 + rnd() * 20) * PPU, rz = (6 + rnd() * 12) * PPU;
      // even cover, no clumps: one blotch per neighbourhood, or the near field
      // of the start straight ends up entirely rust
      if (laid.some((p) => Math.hypot(wx - p.x, wz - p.z) < 24)) continue;
      if (water.some((l) => Math.hypot(wx - l!.x, wz - l!.z) < Math.max(l!.rx, l!.rz) + 5)) continue;
      if (track.some((p) => Math.hypot(wx - p.x, wz - p.z) < ROAD_HALF + 5)) continue;
      laid.push({ x: wx, z: wz });
      const cx = (wx + HALF_G) * PPU, cy = (wz + HALF_G) * PPU;
      g.fillStyle = rnd() > 0.5 ? 'rgba(146,64,36,0.15)' : 'rgba(174,88,46,0.12)';
      g.beginPath();
      g.ellipse(cx, cy, rx, rz, rnd() * Math.PI, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(206,134,84,0.09)';
      g.beginPath();
      g.ellipse(cx + rx * 0.2, cy - rz * 0.25, rx * 0.55, rz * 0.5, rnd() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Cherry petals: a soft pink scatter under the blossom trees.
  if (map.petals) {
    for (let i = 0; i < 9000; i++) {
      const x = (rnd() * PX) | 0, y = (rnd() * PX) | 0;
      g.fillStyle = rnd() > 0.45 ? 'rgba(255,196,218,0.55)' : 'rgba(255,225,236,0.45)';
      g.fillRect(x, y, rnd() > 0.6 ? 2 : 1, 1);
    }
    for (let i = 0; i < 180; i++) {
      const cx = rnd() * PX, cy = rnd() * PX;
      for (let k = 0; k < 10; k++) {
        g.fillStyle = rnd() > 0.5 ? 'rgba(255,190,214,0.5)' : 'rgba(255,232,240,0.4)';
        g.fillRect((cx + (rnd() - 0.5) * 20) | 0, (cy + (rnd() - 0.5) * 20) | 0, 1, 1);
      }
    }
  }

  for (let i = 0; i < 420; i++) {
    const cx = rnd() * PX, cy = rnd() * PX;
    for (let k = 0; k < 14; k++) {
      g.fillStyle = rnd() > 0.5 ? map.palette.bladeB : map.palette.bladeA;
      g.globalAlpha = 0.35;
      g.fillRect((cx + (rnd() - 0.5) * 22) | 0, (cy + (rnd() - 0.5) * 22) | 0, 2, 2);
    }
  }
  g.globalAlpha = 1;

  /* Wind ripples. A desert floor is not one flat colour: the wind combs the
     sand into low ridges, and every ridge in a stretch of desert runs the same
     way. Two tones of short stroke at one angle, and the sand reads as sand. */
  if (map.windRipples) {
    g.save();
    g.translate(PX / 2, PX / 2);
    g.rotate(0.52);
    for (let i = 0; i < 1600; i++) {
      const x = (rnd() - 0.5) * PX * 1.5;
      const y = (rnd() - 0.5) * PX * 1.5;
      g.fillStyle = rnd() > 0.5 ? 'rgba(232,210,164,0.28)' : 'rgba(148,116,70,0.20)';
      g.fillRect(x, y, 9 + rnd() * 24, 1);
    }
    g.restore();
  }

  /* Saltmarsh, drawn as pixel art rather than washes: every mark is opaque and
     laid on a coarse grid of art pixels, so it stays crisp under the racing
     camera. The salt flat is a set of hard-edged pans with a crust rim, tidal
     channels wind through it with reeds on both banks, and wherever the road
     runs by the water a sandy shoulder carries the beach right up to the verge. */
  if (map.marsh) {
    const water = [map.lake, ...(map.lakes ?? [])].filter((l) => !!l) as NonNullable<MapDef['lake']>[];
    const ca = Math.cos(SHORE_ROTATION), sa = Math.sin(SHORE_ROTATION);
    const inWater = (x: number, z: number, pad = 0) => water.some((l) => {
      const dx = x - l.x, dz = z - l.z;
      const u = dx * ca + dz * sa, v = -dx * sa + dz * ca;
      return (u / (l.rx - 2 + pad)) ** 2 + (v / (l.rz - 1.8 + pad)) ** 2 < 1;
    });
    const C = 3;   // one art pixel, in texture pixels
    const snap = (v: number) => Math.floor(v / C) * C;
    const disc = (wx: number, wz: number, r: number, color: string, ctx = g) => {
      const cx = (wx + HALF_G) * PPU, cy = (wz + HALF_G) * PPU, rp = r * PPU;
      ctx.fillStyle = color;
      for (let y = snap(cy - rp); y <= cy + rp; y += C) {
        for (let x = snap(cx - rp); x <= cx + rp; x += C) {
          if ((x + C / 2 - cx) ** 2 + (y + C / 2 - cy) ** 2 <= rp * rp) ctx.fillRect(x, y, C, C);
        }
      }
    };
    const tuft = (wx: number, wz: number) => {
      const x = snap((wx + HALF_G) * PPU), y = snap((wz + HALF_G) * PPU);
      g.fillStyle = rnd() > 0.45 ? '#3f6436' : '#7c9a58';
      g.fillRect(x, y - C, C, C * (2 + ((rnd() * 2) | 0)));
      if (rnd() > 0.5) g.fillRect(x + C, y, C, C * 2);
    };
    /* a pan: an irregular polygon rasterised on the art grid, its outer ring
       of cells in the rim colour */
    const pan = (wx: number, wz: number, r: number, body: string, rim: string) => {
      const k = 9 + ((rnd() * 4) | 0), rot = rnd() * Math.PI, squash = 0.6 + rnd() * 0.3;
      const poly: { x: number; y: number }[] = [];
      for (let i = 0; i < k; i++) {
        const a = (i / k) * Math.PI * 2, rr = r * (0.72 + rnd() * 0.4);
        const u = Math.cos(a) * rr, v = Math.sin(a) * rr * squash;
        poly.push({
          x: (wx + u * Math.cos(rot) - v * Math.sin(rot) + HALF_G) * PPU,
          y: (wz + u * Math.sin(rot) + v * Math.cos(rot) + HALF_G) * PPU,
        });
      }
      const inside = (x: number, y: number) => {
        let c = false;
        for (let i = 0, j = k - 1; i < k; j = i++) {
          const a = poly[i], b = poly[j];
          if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) c = !c;
        }
        return c;
      };
      const xs = poly.map((p) => p.x), ys = poly.map((p) => p.y);
      for (let y = snap(Math.min(...ys)); y <= Math.max(...ys); y += C) {
        for (let x = snap(Math.min(...xs)); x <= Math.max(...xs); x += C) {
          const cx = x + C / 2, cy = y + C / 2;
          if (!inside(cx, cy)) continue;
          const edge = !inside(cx - C, cy) || !inside(cx + C, cy)
            || !inside(cx, cy - C) || !inside(cx, cy + C);
          g.fillStyle = edge ? rim : body;
          g.fillRect(x, y, C, C);
        }
      }
      return inside;
    };
    /* a tidal channel: a meander stamped as a mud bank, then the water in it,
       reeds along both banks, stopping short of the verge */
    const channel = (x: number, z: number, heading: number, metres: number, w: number) => {
      const path: { x: number; z: number; a: number }[] = [];
      let turn = 0;
      for (let m = 0; m < metres; m += 0.6) {
        if (nearRoad(x, z, ROAD_HALF + 2.5)) break;
        path.push({ x, z, a: heading });
        turn = turn * 0.9 + (rnd() - 0.5) * 0.16;
        heading += turn;
        x += Math.cos(heading) * 0.6;
        z += Math.sin(heading) * 0.6;
      }
      const width = (i: number) => w * (1 - (i / Math.max(1, path.length)) * 0.55);
      path.forEach((p, i) => disc(p.x, p.z, width(i) + 0.5, '#6f6a4c'));
      path.forEach((p, i) => disc(p.x, p.z, width(i), map.palette.water));
      if (waterMask) path.forEach((p, i) => disc(p.x, p.z, width(i), '#000', waterMask));
      path.forEach((p, i) => {
        if (i % 3) return;
        disc(p.x, p.z, width(i) * 0.35, '#4f8fa0');
        for (const s of [-1, 1]) {
          const off = width(i) + 0.7 + rnd() * 0.9;
          tuft(p.x - Math.sin(p.a) * off * s, p.z + Math.cos(p.a) * off * s);
        }
      });
    };

    for (const zone of map.dressing?.open ?? []) {
      // the flat itself, then its crust, a few satellite pans round it and the
      // salt crystals scattered on the crust
      const crust = pan(zone.x, zone.z, zone.r * 0.8, '#cfc79c', '#a39d74');
      pan(zone.x + (rnd() - 0.5) * zone.r * 0.3, zone.z + (rnd() - 0.5) * zone.r * 0.3,
        zone.r * 0.45, '#e6e0c2', '#d6ceaa');
      const n = Math.max(2, Math.round(zone.r / 6));
      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2, d = zone.r * (0.55 + rnd() * 0.35);
        pan(zone.x + Math.cos(a) * d, zone.z + Math.sin(a) * d, zone.r * (0.18 + rnd() * 0.12),
          '#ddd6b4', '#9f9a72');
      }
      for (let i = 0; i < zone.r * 14; i++) {
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * zone.r * 0.8;
        const x = snap((zone.x + Math.cos(a) * d + HALF_G) * PPU);
        const y = snap((zone.z + Math.sin(a) * d + HALF_G) * PPU);
        if (!crust(x + C / 2, y + C / 2)) continue;
        g.fillStyle = rnd() > 0.5 ? '#f6f3e4' : '#bdb58a';
        g.fillRect(x, y, C, C);
      }
      // channels wind in from the rim of the flat toward its middle
      const ch = zone.r > 10 ? 2 : 1;
      for (let i = 0; i < ch; i++) {
        const a = rnd() * Math.PI * 2;
        channel(zone.x + Math.cos(a) * zone.r * 1.05, zone.z + Math.sin(a) * zone.r * 1.05,
          a + Math.PI + (rnd() - 0.5) * 0.6, zone.r * 1.7, 0.9 + rnd() * 0.4);
      }
      // reed beds round the rim
      for (let i = 0; i < zone.r * 5; i++) {
        const a = rnd() * Math.PI * 2, d = zone.r * (0.85 + rnd() * 0.3);
        const x = zone.x + Math.cos(a) * d, z = zone.z + Math.sin(a) * d;
        if (!nearRoad(x, z, ROAD_HALF + 2) && !inWater(x, z, 1)) tuft(x, z);
      }
    }
    // and one channel draining each water body out of its far end into the flat
    for (const l of water) {
      const a = Math.PI + 0.35;
      channel(l.x + Math.cos(a) * (l.rx - 2.5), l.z + Math.sin(a) * (l.rx - 2.5),
        a + 0.2, 26, 1.4);
    }

    /* Beach shoulders: where the water comes within a few metres of the road,
       sand runs from the verge to the waterline, dry and pale at the top with
       marram tufts in it. The lake pass lays its own beach ring over the far
       edge, so the two meet without a seam. */
    for (let i = 0; i < track.length; i += 2) {
      for (const side of [-1, 1]) {
        let reach = 0;
        for (let d = ROAD_HALF + 0.6; d < ROAD_HALF + 12; d += 0.5) {
          const p = edgeAt(track, i, side * d);
          if (inWater(p.x, p.z, 2)) { reach = d; break; }
        }
        if (!reach) continue;
        for (let d = ROAD_HALF + 0.6; d <= reach + 0.5; d += 0.8) {
          const p = edgeAt(track, i, side * d);
          if (nearRoad(p.x, p.z, ROAD_HALF + 0.4)) continue;
          disc(p.x, p.z, 0.75, map.palette.sand);
        }
        const top = edgeAt(track, i, side * (ROAD_HALF + 1.3 + rnd() * 0.6));
        disc(top.x, top.z, 0.35, '#e4d9ae');
        if (rnd() > 0.7) {
          const d = ROAD_HALF + 2 + rnd() * Math.max(0.5, reach - ROAD_HALF - 3);
          const p = edgeAt(track, i, side * d);
          tuft(p.x, p.z);
        }
      }
    }
  }

  /* A street through a village. Buildings standing alone in a field read as
     crates dropped from above; a track between them reads as a place. Every
     building is joined to its two nearest neighbours, so the streets follow the
     layout instead of a hand-drawn line that no longer fits it. */
  if (map.town && map.town.length > 2) {
    const pts = map.town.map(([x, z]) => ({ x: (x + HALF_G) * PPU, y: (z + HALF_G) * PPU }));
    const links = new Set<string>();
    const mToPx = 1 * PPU;
    g.lineCap = 'round';
    for (let i = 0; i < pts.length; i++) {
      const near = pts
        .map((p, j) => ({ j, d: Math.hypot(p.x - pts[i].x, p.y - pts[i].y) }))
        .filter((o) => o.j !== i && o.d < 16 * mToPx)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
      for (const { j } of near) {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (links.has(key)) continue;
        links.add(key);
        g.strokeStyle = 'rgba(150,132,98,0.55)';
        g.lineWidth = 3.2 * mToPx;
        g.beginPath();
        g.moveTo(pts[i].x, pts[i].y);
        g.lineTo(pts[j].x, pts[j].y);
        g.stroke();
      }
    }
    for (let i = 0; i < 2400; i++) {
      const p = pts[(rnd() * pts.length) | 0];
      g.fillStyle = rnd() > 0.5 ? 'rgba(120,104,74,0.5)' : 'rgba(176,160,124,0.5)';
      g.fillRect((p.x + (rnd() - 0.5) * 26 * mToPx) | 0,
        (p.y + (rnd() - 0.5) * 26 * mToPx) | 0, 1, 1);
    }
    g.lineCap = 'butt';
  }

  for (const lake of [map.lake, ...(map.lakes ?? [])]) {
    if (!lake) continue;
    const lx = (lake.x + HALF_G) * PPU, ly = (lake.z + HALF_G) * PPU;
    const [rx, rz] = waterRadii(lake);
    if (waterMask) {
      const swash = map.id === 'coast' ? SWASH_WIDTH : 0;
      waterMask.fillStyle = '#fff';
      waterMask.beginPath();
      waterMask.ellipse(lx, ly, (rx + swash) * PPU, (rz + swash) * PPU, SHORE_ROTATION, 0, Math.PI * 2);
      waterMask.fill();
    }
    g.fillStyle = map.palette.sand;
    g.beginPath();
    g.ellipse(lx, ly, lake.rx * PPU, lake.rz * PPU, 0.35, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = map.palette.water;
    g.beginPath();
    g.ellipse(lx, ly, rx * PPU, rz * PPU, SHORE_ROTATION, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = map.palette.waterLt;
    g.beginPath();
    g.ellipse(lx - 2 * PPU, ly - 1.5 * PPU, lake.rx * 0.55 * PPU, lake.rz * 0.42 * PPU, 0.35, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 40; i++) {
      const a = rnd() * Math.PI * 2, r = rnd();
      g.fillStyle = 'rgba(220,245,250,0.45)';
      g.fillRect(lx + Math.cos(a) * lake.rx * 0.8 * PPU * r, ly + Math.sin(a) * lake.rz * 0.7 * PPU * r, 6, 2);
    }

    /* A map with several lakes is read from above and from the bank, so its
       water gets the cues that make it water: a deeper middle, a foam line at
       the waterline, reeds in the shallows and dry sand up the beach. */
    if (shoreDetail) {
      const ca = Math.cos(0.35), sa = Math.sin(0.35);
      const at = (u: number, v: number) => ({
        x: lx + (u * ca - v * sa) * PPU,
        y: ly + (u * sa + v * ca) * PPU,
      });
      g.save();
      g.beginPath();
      g.ellipse(lx, ly, (lake.rx - 2) * PPU, (lake.rz - 1.8) * PPU, 0.35, 0, Math.PI * 2);
      g.clip();
      g.fillStyle = 'rgba(12,44,62,0.26)';
      g.beginPath();
      g.ellipse(lx, ly, (lake.rx - 2) * 0.58 * PPU, (lake.rz - 1.8) * 0.58 * PPU, 0.35, 0, Math.PI * 2);
      g.fill();
      g.restore();
      if (map.id !== 'coast') {
        g.strokeStyle = 'rgba(226,246,244,0.42)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.ellipse(lx, ly, rx * PPU, rz * PPU, SHORE_ROTATION, 0, Math.PI * 2);
        g.stroke();
      }
      for (let i = 0; i < 170; i++) {
        const t = rnd() * Math.PI * 2;
        const p = at(Math.cos(t) * (lake.rx - 2) * (0.94 + rnd() * 0.05),
          Math.sin(t) * (lake.rz - 1.8) * (0.94 + rnd() * 0.05));
        g.fillStyle = rnd() > 0.45 ? 'rgba(62,110,60,0.75)' : 'rgba(96,146,78,0.7)';
        g.fillRect(p.x | 0, p.y | 0, 1, rnd() > 0.6 ? 3 : 2);
      }
      for (let i = 0; i < 220; i++) {
        const t = rnd() * Math.PI * 2;
        const p = at(Math.cos(t) * lake.rx * (1 + rnd() * 0.05),
          Math.sin(t) * lake.rz * (1 + rnd() * 0.05));
        g.fillStyle = rnd() > 0.5 ? 'rgba(246,234,200,0.5)' : 'rgba(150,128,92,0.4)';
        g.fillRect(p.x | 0, p.y | 0, 1, 1);
      }
    }

    /* Interlagos runs between its lakes, so the arcs the racing line can see
       get a real shore: the sand runs out from the waterline toward the
       circuit — a shelf the tyre wall stands on — with a pale lip where the
       water is shallow over it. Only along the road-facing arcs, the same
       gate the tyre wall uses. */
    if (map.id === 'interlagos') {
      const ca2 = Math.cos(0.35), sa2 = Math.sin(0.35);
      const shelf = (f: number, w: number, color: string, wet = false) => {
        g.strokeStyle = color;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.beginPath();
        if (waterMask) {
          waterMask.save();
          waterMask.globalCompositeOperation = wet ? 'source-over' : 'destination-out';
          waterMask.strokeStyle = '#fff';
          waterMask.lineWidth = w;
          waterMask.lineCap = 'round';
          waterMask.beginPath();
        }
        let pen = false;
        for (let s = 0; s <= 96; s++) {
          const t = (s / 96) * Math.PI * 2;
          const wx = lake.x + Math.cos(t) * (lake.rx - 2) * f * ca2
            - Math.sin(t) * (lake.rz - 1.8) * f * sa2;
          const wz = lake.z + Math.cos(t) * (lake.rx - 2) * f * sa2
            + Math.sin(t) * (lake.rz - 1.8) * f * ca2;
          if (!nearRoad(wx, wz, ROAD_HALF + 18)) { pen = false; continue; }
          const px = (wx + HALF_G) * PPU, py = (wz + HALF_G) * PPU;
          pen ? g.lineTo(px, py) : g.moveTo(px, py);
          if (waterMask) {
            pen ? waterMask.lineTo(px, py) : waterMask.moveTo(px, py);
          }
          pen = true;
        }
        g.stroke();
        if (waterMask) {
          waterMask.stroke();
          waterMask.restore();
        }
      };
      // the shelf itself, sand run out from the waterline toward the verge
      shelf(1.04, 5.5 * PPU, map.palette.sand);
      // dry cream at the top of it, where feet and tyres have been
      shelf(1.09, 1.2 * PPU, 'rgba(246,236,206,0.8)');
      // and shallow water lapping over the lip, inside the waterline
      shelf(0.975, 1.6 * PPU, map.palette.waterLt, true);
      g.lineCap = 'butt';
    }
  }

  /* The frozen lake is the map's destination, so its ice is authored, not a
     blue disc: pale ice freezing from the rim in, a crack web from a few
     impact points, wind-scoured streaks off the pass, skate trails, two
     fishing holes that match the tip-ups standing on the ice, and drifts
     blown over the shore. */
  if (map.snow && map.lake) {
    const lk = map.lake;
    const lx = (lk.x + HALF_G) * PPU, ly = (lk.z + HALF_G) * PPU;
    const ca = Math.cos(0.35), sa = Math.sin(0.35);
    const at = (u: number, v: number) => ({
      x: lx + (u * ca - v * sa) * PPU,
      y: ly + (u * sa + v * ca) * PPU,
    });
    const rimU = lk.rx - 2, rimV = lk.rz - 1.8;
    // the ice sheet: pale at the rim where it froze first, blue toward the middle
    g.save();
    g.beginPath();
    g.ellipse(lx, ly, rimU * PPU, rimV * PPU, 0.35, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = '#d4ecf5';
    g.fillRect(lx - rimU * PPU, ly - rimV * PPU, rimU * 2 * PPU, rimV * 2 * PPU);
    g.fillStyle = 'rgba(111,161,197,0.5)';
    g.beginPath();
    g.ellipse(lx, ly, rimU * 0.62 * PPU, rimV * 0.62 * PPU, 0.35, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(63,111,176,0.35)';
    g.beginPath();
    g.ellipse(lx, ly, rimU * 0.34 * PPU, rimV * 0.34 * PPU, 0.35, 0, Math.PI * 2);
    g.fill();
    // wind scours streaks across the ice, off the pass toward the south-east
    for (let i = 0; i < 26; i++) {
      const u = -rimU + rnd() * rimU * 2, v = -rimV + rnd() * rimV * 2;
      const p = at(u, v), q = at(u + 5 + rnd() * 4, v + 2.4 + rnd() * 1.6);
      g.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.30)' : 'rgba(150,196,222,0.35)';
      g.lineWidth = 1 + rnd() * 2;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(q.x, q.y);
      g.stroke();
    }
    // trapped air bubbles under the surface
    for (let i = 0; i < 130; i++) {
      const t = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
      const p = at(Math.cos(t) * rimU * 0.9 * r, Math.sin(t) * rimV * 0.9 * r);
      g.fillStyle = rnd() > 0.4 ? 'rgba(255,255,255,0.5)' : 'rgba(214,236,246,0.6)';
      g.fillRect(p.x | 0, p.y | 0, 1, 1);
    }
    // the crack web: long radiating splits from three impact points
    for (const [hu, hv] of [[-3, 1.5], [3.5, -2], [0.5, 3]] as [number, number][]) {
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + rnd() * 0.5;
        let u = hu, v = hv;
        g.beginPath();
        for (let s = 0; s < 6; s++) {
          const step = 1.2 + rnd() * 1.4;
          u += Math.cos(a + (rnd() - 0.5) * 0.35) * step;
          v += Math.sin(a + (rnd() - 0.5) * 0.35) * step * (rimV / rimU);
          const p = at(u, v);
          s ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y);
        }
        g.strokeStyle = 'rgba(43,84,120,0.5)';
        g.lineWidth = 1.4;
        g.stroke();
        // the white refraction line a hand-width off the crack
        g.save();
        g.translate(PPU * 0.12, PPU * 0.12);
        g.strokeStyle = 'rgba(255,255,255,0.4)';
        g.lineWidth = 1;
        g.stroke();
        g.restore();
      }
    }
    // skate trails: two loops somebody cut on the way to the holes
    g.strokeStyle = 'rgba(246,252,255,0.8)';
    g.lineWidth = 2;
    for (const [tu, tv, tr] of [[-2, 5, 3.2], [4, 2, 2.6], [-6, -1, 3.5], [0, -2, 4.2], [9, -1, 2.9]] as [number, number, number][]) {
      g.beginPath();
      for (let s = 0; s <= 22; s++) {
        const a = (s / 22) * Math.PI * 2;
        const p = at(tu + Math.cos(a) * tr * (1 + 0.18 * Math.sin(a * 2)),
          tv + Math.sin(a) * tr * 0.62 * (1 + 0.18 * Math.cos(a * 3)));
        s ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y);
      }
      g.stroke();
    }
    for (const path of [[[-15, -1], [-9, 0], [-5, 2], [0, 1], [5, 4]], [[-5, 2], [-2, 0], [1, -3], [8, -5], [13, -3]]]) {
      const points = path.map(([u, v]) => at(u, v));
      for (const [color, shift, width] of [['#5798b9', 0, 1.8], ['#d4f5ff', 1.6, 1]] as const) {
        g.beginPath();
        for (const [i, p] of points.entries()) {
          if (i) g.lineTo(p.x, p.y + shift);
          else g.moveTo(p.x, p.y + shift);
        }
        g.strokeStyle = color;
        g.lineWidth = width;
        g.stroke();
      }
    }
    // the fishing holes, dark water showing through, with a pale lip
    for (const [hu, hv] of frostbiteFishingHoles) {
      const p = at(hu, hv);
      g.fillStyle = 'rgba(21,42,64,0.9)';
      g.beginPath();
      g.ellipse(p.x, p.y, 0.55 * PPU, 0.4 * PPU, 0.35, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(233,247,252,0.8)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(p.x, p.y, 0.7 * PPU, 0.52 * PPU, 0.35, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
    g.save();
    g.fillStyle = '#a2b7c6';
    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      const p = at(-16.8 + t * 10.4, -5.3 - Math.sin(t * Math.PI) * 1.2 + (i % 2 ? 0.18 : -0.18));
      g.save();
      g.translate(p.x, p.y);
      g.rotate(0.35);
      g.fillRect(-2, -2, 5, 4);
      g.fillRect(-3, -1, 2, 2);
      g.restore();
    }
    g.restore();
    // drifts blown over the shore ring, arcs of snow across the icy sand
    for (let i = 0; i < 12; i++) {
      const t = rnd() * Math.PI * 2;
      const u = Math.cos(t) * lk.rx * (0.98 + rnd() * 0.06);
      const v = Math.sin(t) * lk.rz * (0.98 + rnd() * 0.06);
      const p = at(u, v);
      g.strokeStyle = 'rgba(250,253,255,0.85)';
      g.lineWidth = 2 + rnd() * 3;
      g.beginPath();
      g.moveTo(p.x, p.y);
      const q = at(u + 2.5 + rnd() * 2, v + 1.2 + rnd() * 1.2);
      g.quadraticCurveTo(p.x + (q.x - p.x) * 0.4, p.y - 3, q.x, q.y);
      g.stroke();
    }
  }

  if (map.snowGear) {
    paintFrostbiteSectors(g, track, ROAD_HALF, HALF_G, PPU);
    const banks: [number, number][][] = [[], []];
    for (let i = 0; i < track.length; i++) {
      const turn = curvature(track, i);
      for (const [j, side] of [-1, 1].entries()) {
        const p = edgeAt(track, i, side * (ROAD_HALF + 2.7));
        const clear = !nearRoad(p.x, p.z, ROAD_HALF + 1.7);
        if (turn * side > 0.12 && clear) {
          banks[j].push([p.x, p.z]);
        } else if (banks[j].length) {
          if (banks[j].length >= 5) {
            for (const [color, width, shift] of [
              ['#a6b9c7', 2.2, 0.3], ['#eff6fb', 1.8, 0], ['#fafcff', 0.7, -0.24],
            ] as const) {
              strokePath(g, banks[j].map(([x, z]) => ({ x, z: z + shift })), color, width * PPU, false);
            }
          }
          banks[j] = [];
        }
      }
    }
  }

  if (map.petals) {
    const petal = mulberry(4183);
    for (const side of [-1, 1]) {
      strokePath(g, offsetPath(track, side * (ROAD_HALF + 1.4)), 'rgba(214,130,163,0.38)', 2.5 * PPU);
      for (let i = 0; i < track.length - 1; i++) {
        const a = track[i], b = track[i + 1];
        const count = Math.round(Math.hypot(b.x - a.x, b.z - a.z) * 30);
        for (let k = 0; k < count; k++) {
          const p = edgeAt(track, i, side * (ROAD_HALF + 0.85 + petal() ** 1.6 * 2));
          const t = petal();
          const x = (p.x + (b.x - a.x) * t + HALF_G) * PPU;
          const y = (p.z + (b.z - a.z) * t + HALF_G) * PPU;
          g.fillStyle = petal() < 0.4 ? 'rgba(255,219,231,0.78)' : 'rgba(240,155,187,0.65)';
          g.fillRect(x | 0, y | 0, petal() < 0.5 ? 2 : 1, 1);
        }
      }
    }
  }

  if (map.id === 'interlagos') {
    const path = (points: number[][], color: string, width: number) =>
      strokePath(g, points.map(([x, z]) => ({ x, z })), color, width * PPU, false);
    path([[33, 90], [35, 96], [39, 101], [42, 108], [37, 114], [31, 117], [23, 121]], '#9e7651', 4.6);
    path([[35, 96], [43, 95], [48, 98], [50, 106], [47, 115], [40, 117]], '#97694c', 10.2);
    path([[33, 90], [35, 96], [39, 101], [42, 108], [37, 114], [31, 117], [23, 121]], '#b3a28a', 1.75);
    path([[38, 100], [44, 98], [47, 101], [47, 110], [43, 115], [37, 114]], '#c2a07c', 1.35);
    path([[-2, 80], [0.5, 83.6], [3.6, 85.6], [4, 89.2], [8, 94.5], [11, 96.5]], '#9e7651', 2.7);
    path([[26, 74], [27.5, 78.4], [32.1, 85.9], [35.6, 91.6], [36, 96], [38, 101]], '#b3a28a', 2.5);
    path([[18, 102.7], [11.8, 104.3], [7.2, 101.3], [2.2, 103.1], [-3, 104]], '#9e7651', 2.6);
  }

  /* Gravel: every corner that actually asks something of the car gets a
     painted run-off apron behind it, with the red and white band along its far
     edge. Paint both before the shoulders and asphalt so the full width of
     each road stays clear, even where another corner's apron reaches it. */
  if (map.flagKerbs) {
    const n = track.length;

    let lastTrap = -999;
    for (let k = 0; k < n; k++) {
      const c = Math.abs(curvature(track, k));
      if (c < 0.5) continue;
      if (c < Math.abs(curvature(track, (k - 1 + n) % n)) || c < Math.abs(curvature(track, (k + 1) % n))) continue;
      if (k - lastTrap < 40) continue;
      lastTrap = k;
      // outside of the corner: the sign of the turn picks which side that is
      const side = curvature(track, k) > 0 ? 1 : -1;
      const span = 13;
      const inner: P2[] = [], outer: P2[] = [];
      if (Array.from({ length: 2 * span + 1 }, (_, s) => (k + s - span + n) % n).some(elevated)) continue;
      for (let s = -span; s <= span; s++) {
        const t = Math.abs(s) / span;
        const depth = 5.2 * (1 - t * t * t);
        const at = (k + s + n) % n;
        inner.push(edgeAt(track, at, side * (ROAD_HALF + 0.3)));
        outer.push(edgeAt(track, at, side * (ROAD_HALF + 0.3 + depth)));
      }
      // a run-off that would run into a lake just muddles the shore: skip it
      if (outer.some((p) => [map.lake, ...(map.lakes ?? [])].some((l) => l
        && ((p.x - l.x) / (l.rx + 1.6)) ** 2 + ((p.z - l.z) / (l.rz + 1.6)) ** 2 < 1))) continue;
      runoff?.push(inner.concat([...outer].reverse()));
      g.beginPath();
      inner.forEach((p, idx) => {
        const x = (p.x + HALF_G) * PPU, y = (p.z + HALF_G) * PPU;
        idx ? g.lineTo(x, y) : g.moveTo(x, y);
      });
      for (let idx = outer.length - 1; idx >= 0; idx--) {
        const p = outer[idx];
        g.lineTo((p.x + HALF_G) * PPU, (p.z + HALF_G) * PPU);
      }
      g.closePath();
      g.fillStyle = '#b9ae8e';
      g.fill();
      g.save();
      g.clip();
      for (let d = 0; d < 900; d++) {
        const p = outer[(rnd() * outer.length) | 0];
        const q = inner[(rnd() * inner.length) | 0];
        const m = rnd();
        const x = (q.x + (p.x - q.x) * m + HALF_G) * PPU;
        const y = (q.z + (p.z - q.z) * m + HALF_G) * PPU;
        g.fillStyle = rnd() > 0.5 ? '#cbc2a4' : '#9c9274';
        g.fillRect(x | 0, y | 0, 1, 1);
      }
      g.restore();
      // the red and white band on the far edge of the run-off
      strokePath(g, outer, '#efe9d8', 0.8 * PPU, false);
      dotted(g, outer, '#c8463c', 0.8 * PPU, 1.1 * PPU, 1.1 * PPU, false);
    }
  }

  const surface = sceneryStyle(map.id);
  if (surface) {
    for (const side of [-1, 1]) {
      const verge = offsetPath(track, side * (ROAD_HALF + 0.86));
      dotted(g, verge, surface.verge, 0.69 * PPU, surface.vergeDash * PPU, 1.8 * PPU);
    }
  }
  strokePath(g, track, map.palette.shoulder, (ROAD_HALF * 2 + 1.6) * PPU);
  strokePath(g, track, map.palette.asphalt, ROAD_HALF * 2 * PPU);
  if (waterMask) {
    waterMask.globalCompositeOperation = 'destination-out';
    strokePath(waterMask, track, '#fff', (ROAD_HALF * 2 + 1.6) * PPU);
    waterMask.globalCompositeOperation = 'source-over';
  }

  g.globalAlpha = 1;
  for (let i = 0; i < 24000; i++) {
    const p = track[(rnd() * track.length) | 0];
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * ROAD_HALF * 0.96;
    const x = (p.x + Math.cos(a) * r + HALF_G) * PPU;
    const y = (p.z + Math.sin(a) * r + HALF_G) * PPU;
    g.globalAlpha = 0.5 + rnd() * 0.4;
    g.fillStyle = rnd() > 0.5 ? map.palette.grainA : map.palette.grainB;
    g.fillRect(x | 0, y | 0, rnd() > 0.7 ? 2 : 1, 1);
  }

  g.globalAlpha = 1;

  if (map.id === 'sakura') {
    const petal = mulberry(4791);
    for (let i = 0; i < track.length; i++) {
      const { x, z } = track[i];
      if (x < 14 || x > 44 || z < 14 || z > 37) continue;
      const a = track[i], b = track[(i + 1) % track.length];
      for (const side of [-1, 1]) {
        for (let k = 0; k < 6; k++) {
          const p = edgeAt(track, i, side * (ROAD_HALF - petal() ** 1.7 * 2.8));
          const t = petal();
          g.fillStyle = petal() < 0.55 ? 'rgba(255,206,221,0.62)' : 'rgba(221,117,158,0.68)';
          g.fillRect((p.x + (b.x - a.x) * t + HALF_G) * PPU,
            (p.z + (b.z - a.z) * t + HALF_G) * PPU, 1 + (k % 3), k % 2 + 1);
        }
      }
    }
  }

  const gap = track.findIndex((_, i) => elevated(i));
  const markRoad = (path: P2[], paint: (run: P2[], closed: boolean) => void) => {
    if (gap < 0) { paint(path, true); return; }
    let run: P2[] = [];
    for (let step = 1; step <= path.length; step++) {
      const i = (gap + step) % path.length;
      if (elevated(i)) {
        if (run.length > 1) paint(run, false);
        run = [];
      } else run.push(path[i]);
    }
  };
  for (const side of [1, -1]) {
    if (surface) {
      markRoad(offsetPath(track, side * (ROAD_HALF - 1.05)), (run, closed) =>
        dotted(g, run, surface.wear, 0.13 * PPU, 3.6 * PPU, 2.9 * PPU, closed));
    }
    markRoad(offsetPath(track, side * (ROAD_HALF - 0.45)), (run, closed) =>
      strokePath(g, run, map.palette.line, 0.34 * PPU, closed));
  }
  for (const side of [1, -1]) {
    markRoad(offsetPath(track, side * (ROAD_HALF + 0.15)), (run, closed) => {
      strokePath(g, run, map.palette.kerbA, 0.7 * PPU, closed);
      dotted(g, run, map.palette.kerbB, 0.7 * PPU, 1.5 * PPU, 1.5 * PPU, closed);
    });
  }

  if (map.id === 'mesa') {
    for (const [x, z] of [[35, -23], [-28, 4], [34, 15], [-50, -22]]) {
      const center = track.reduce((best, p, i) =>
        Math.hypot(p.x - x, p.z - z) < Math.hypot(track[best].x - x, track[best].z - z) ? i : best, 0);
      const side = Math.sign(curvature(track, center));
      const scuff = (from: number, length: number, offset: number, sweep: number) =>
        Array.from({ length }, (_, j) => {
          const i = (center + from + j + track.length) % track.length;
          const bow = Math.sin(j * Math.PI / (length - 1));
          return edgeAt(track, i, side * (ROAD_HALF + offset + bow * sweep));
        });
      strokePath(g, scuff(-13, 36, 0.74, 0.18), '#754832', 0.27 * PPU, false);
      strokePath(g, scuff(-9, 34, 1.17, 0.15), '#754832', 0.23 * PPU, false);
      dotted(g, scuff(-9, 28, 0.74, 0.18), '#593b2f', 0.16 * PPU, 0.27 * PPU, 0.17 * PPU, false);
      strokePath(g, scuff(-21, 14, 1.05, 0.17), '#6c4835', 0.24 * PPU, false);
    }
  }

  /* Flag kerbs: the corners the gravel belongs to also swap the plain white
     and red pair for the flag's green and yellow, so the kerb itself tells you
     where the work is. */
  if (map.flagKerbs) {
    const n = track.length;
    const flagY = '#f4c518', flagG = '#0e7f3c';
    let i = 0;
    while (i < n) {
      if (elevated(i) || Math.abs(curvature(track, i)) < 0.18) { i++; continue; }
      const from = i;
      while (i < n && !elevated(i) && Math.abs(curvature(track, i)) >= 0.18) i++;
      if (i - from < 10) continue;
      for (const side of [1, -1]) {
        const edge: P2[] = [];
        for (let k = from; k <= i && !elevated(k % n); k++) edge.push(edgeAt(track, k % n, side * (ROAD_HALF + 0.15)));
        strokePath(g, edge, flagY, 0.7 * PPU, false);
        dotted(g, edge, flagG, 0.7 * PPU, 1.5 * PPU, 1.5 * PPU, false);
      }
    }
  }

  if (map.coastQuirks) {
    const water = [map.lake, ...(map.lakes ?? [])].filter((l) => !!l) as NonNullable<MapDef['lake']>[];
    paintCoastGround(g, track, water, ROAD_HALF, (x, z) => [(x + HALF_G) * PPU, (z + HALF_G) * PPU], PPU, waterMask);
  }

  markRoad(track, (run, closed) =>
    dotted(g, run, 'rgba(246,246,240,0.62)', 0.16 * PPU, 1.9 * PPU, 2.4 * PPU, closed));
  if (map.id === 'breaker') paintBreakerRoad(g, HALF_G, PPU, track, ROAD_HALF);

  const si = startIndex(track, map);
  const s = track[si], s2 = track[(si + 3) % track.length];
  // The start line runs across the road, not along it.
  const ang = Math.atan2(s2.z - s.z, s2.x - s.x) + Math.PI * 0.5;
  g.save();
  g.translate((s.x + HALF_G) * PPU, (s.z + HALF_G) * PPU);
  g.rotate(ang);
  const cw = Math.min(0.9, (ROAD_HALF - 0.24) / 5.1) * PPU;
  for (let row = 0; row < 2; row++) {
    for (let col = -6; col < 6; col++) {
      g.fillStyle = (row + col) % 2 === 0 ? '#f2eee2' : '#33333a';
      g.fillRect(col * cw * 0.85, (row - 1) * cw * 0.85, cw * 0.85, cw * 0.85);
    }
  }
  if (surface) {
    g.fillStyle = surface.stripe;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = side * (ROAD_HALF - 0.85) * PPU, y = (1.15 + i * 0.54) * PPU;
        g.fillRect(x - 0.23 * PPU, y, 0.46 * PPU, 0.19 * PPU);
      }
    }
  }
  g.restore();

  if (map.id === 'interlagos') {
    const span = 26 * PPU;
    for (const [x, z, dx, dz] of [[0, 0, span, 0], [PX, 0, -span, 0], [0, 0, 0, span], [0, PX, 0, -span]]) {
      const fade = g.createLinearGradient(x, z, x + dx, z + dz);
      fade.addColorStop(0, map.sky!);
      fade.addColorStop(1, '#63754f00');
      g.fillStyle = fade;
      g.fillRect(Math.min(x, x + dx), Math.min(z, z + dz), Math.abs(dx) || PX, Math.abs(dz) || PX);
    }
  }

  return cv;
}

function mulberry(seed: number) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Cream sponsor board with a hard accent rule, drawn at pixel scale. */
function boardTexture(label: string, accent: string): THREE.Texture {
  const cv = document.createElement('canvas');
  cv.width = 160; cv.height = 48;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#f2eee1';
  g.fillRect(0, 0, 160, 48);
  g.fillStyle = accent;
  g.fillRect(0, 0, 160, 4);
  g.fillRect(0, 44, 160, 4);
  g.fillStyle = '#14161a';
  g.fillRect(6, 9, 148, 2);
  g.fillRect(6, 37, 148, 2);
  g.font = 'bold 20px monospace';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(label, 80, 25);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i % 2 === 0 ? accent : '#14161a';
    g.fillRect(4 + i * 4, 4, 3, 3);
    g.fillRect(160 - 7 - i * 4, 41, 3, 3);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const jpSignFont = '"Drift Japanese", "Noto Sans CJK JP", "Noto Sans JP", sans-serif';

/** Japanese circuit board: cream field, red rising sun, kanji. */
function jpBoardTexture(label: string, accent: string): THREE.Texture {
  const cv = document.createElement('canvas');
  cv.width = 160; cv.height = 64;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#f6f0e4'; g.fillRect(0, 0, 160, 64);
  g.fillStyle = accent; g.fillRect(0, 0, 160, 7); g.fillRect(0, 57, 160, 7);
  g.fillStyle = '#22252a';
  g.fillRect(5, 9, 150, 2); g.fillRect(5, 53, 150, 2);
  g.beginPath(); g.arc(25, 27, 11, 0, Math.PI * 2); g.fillStyle = '#c8463c'; g.fill();
  g.fillStyle = '#f6f0e4'; g.beginPath(); g.arc(25, 27, 7, 0, Math.PI * 2); g.fill();
  g.font = `bold 27px ${jpSignFont}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#1b1d22';
  g.fillText(label, 100, 32);
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function jpBannerTexture(label: string, accent: string): THREE.Texture {
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 192;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#f6f0e4'; g.fillRect(0, 0, 64, 192);
  g.fillStyle = accent; g.fillRect(0, 0, 64, 8); g.fillRect(0, 184, 64, 8);
  g.fillStyle = '#22252a'; g.fillRect(4, 12, 56, 2); g.fillRect(4, 178, 56, 2);
  g.font = `bold 44px ${jpSignFont}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#1b1d22';
  const chars = [...label];
  chars.forEach((ch, i) => g.fillText(ch, 32, 40 + i * 54));
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Brazilian flag board: a yellow field with green rules or the reverse, with
 *  blue corner ticks. Sizeable mono type, so it still reads when it is only a
 *  few dozen pixels tall in the chase view. */
function brBoardTexture(label: string, yellow: boolean): THREE.Texture {
  const cv = document.createElement('canvas');
  cv.width = 192; cv.height = 64;
  const g = cv.getContext('2d')!;
  g.fillStyle = yellow ? '#ffce00' : '#0b8043';
  g.fillRect(0, 0, 192, 64);
  g.fillStyle = yellow ? '#0b8043' : '#ffce00';
  g.fillRect(0, 0, 192, 7);
  g.fillRect(0, 57, 192, 7);
  g.fillStyle = '#1d3f94';
  g.fillRect(5, 11, 16, 4);
  g.fillRect(171, 49, 16, 4);
  g.fillStyle = yellow ? '#0b3a20' : '#ffe97a';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = 30;
  g.font = `bold ${size}px monospace`;
  while (g.measureText(label).width > 176 && size > 11) {
    size--;
    g.font = `bold ${size}px monospace`;
  }
  g.fillText(label, 96, 34);
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** The same flag colours standing up: one letter per band, roadside banner. */
function brBannerTexture(label: string, yellow: boolean): THREE.Texture {
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 192;
  const g = cv.getContext('2d')!;
  g.fillStyle = yellow ? '#ffce00' : '#0b8043';
  g.fillRect(0, 0, 64, 192);
  g.fillStyle = yellow ? '#0b8043' : '#ffce00';
  g.fillRect(0, 0, 64, 9);
  g.fillRect(0, 183, 64, 9);
  const chars = [...label];
  const step = Math.min(46, (192 - 22) / Math.max(1, chars.length));
  g.font = `bold ${Math.min(34, Math.round(step * 0.95))}px monospace`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = yellow ? '#0b3a20' : '#ffe97a';
  chars.forEach((ch, i) => g.fillText(ch, 32, 11 + step * 0.5 + i * step));
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Turn board: three chunky chevrons, pointing left (-1) or right (+1). */
function arrowTexture(dir: number): THREE.Texture {
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 64;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#14161a';
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#f2eee1';
  g.fillRect(0, 0, 64, 3);
  g.fillRect(0, 61, 64, 3);
  g.fillRect(0, 0, 3, 64);
  g.fillRect(61, 0, 3, 64);
  g.fillStyle = '#e0513f';
  for (let i = 0; i < 3; i++) {
    const x = 18 + i * 14;
    for (let k = 0; k < 6; k++) {
      const w = 3;
      const up = 8 + k * 4;
      const down = 56 - k * 4;
      g.fillRect(dir > 0 ? x + k * 3 : x - k * 3, up, w, 6);
      g.fillRect(dir > 0 ? x + k * 3 : x - k * 3, down, w, 6);
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function buildWorld(scene: THREE.Scene, mapId?: string): Promise<World> {
  const map = MAPS.find((m) => m.id === mapId) ?? MAPS[0];
  const railPass = map.id === LAST_TRAIN_ID;
  const rockSprite = map.id === 'mesa' ? 'rock-mesa' : map.snow ? 'rock-snow' : 'rock';
  const markerSprite = map.id === 'coast' ? 'harbor-post' : map.id === 'sakura' ? 'toro'
    : map.snow ? 'slalom-pole' : 'lamp';
  const hasTown = map.props?.buildings !== 0 && map.town?.length !== 0;
  /* sprite fetch+decode is the slowest single await in the build; started up
     front it overlaps the grid and ground painting, which are pure main-thread
     work — the sheets are ready about when the paint is */
  const assetsReady = Promise.all([
    map.trees !== 'sakura' ? loadSheet(map.snow ? '/sprites/pine-snow.png' : '/sprites/pine.png') : null,
    map.trees === 'sakura' ? loadSheet('/sprites/sakura.png') : null,
    map.trees !== 'sakura' ? loadSheet('/sprites/palm.png') : null,
    loadSheet(`/sprites/${rockSprite}.png`), loadSheet(`/sprites/${markerSprite}.png`), loadSheet('/sprites/tyres.png'),
    hasTown ? loadSheet('/sprites/building-a.png') : null,
    hasTown ? loadSheet('/sprites/building-b.png') : null,
    hasTown ? loadSheet('/sprites/building-c.png') : null,
    loadSheet('/sprites/shadow.png'),
    map.fences?.length ? loadSheet('/sprites/snow-fence.png') : null,
    map.id === 'sakura' || map.overpass
      ? document.fonts.load('bold 27px "Drift Japanese"', '桜').catch(() => [])
      : null,
  ]);
  const ROAD_HALF = map.roadHalf ?? 4.4;
  const WORLD = map.world ?? 172;
  const GX = WORLD + 2 * (map.groundPad ?? 4);
  // a wide playfield needs more pixels per unit or the ground goes soft; a
  // padded one keeps the default 2048 px over 180 m so its pixel art holds
  const PX = WORLD > 300 ? 3072 : Math.round((2048 * (map.id === 'interlagos' ? WORLD + 8 : GX)) / 180);
  const HALF = WORLD / 2;
  const group = new THREE.Group();

  const track = sampleTrack(map.ctrl, map.smooth !== false);

  // Fig-eight overpass: one branch climbs a short bridge, the other passes
  // underneath; which branch rises is picked by x-tangent, not heading.
  let bridge: { cx: number; cz: number; dirx: number; dirz: number;
    halfW: number; ramp: number; height: number; upperIdx: number } | null = null;
  const bridgeColliders: Collider[] = [];
  if (map.overpass) {
    const near: number[] = [];
    for (let i = 0; i < track.length; i += 2) {
      if (Math.hypot(track[i].x, track[i].z) < 2.2) near.push(i);
    }
    const i0 = near[0] ?? 0;
    const i1 = near.find((i) => Math.abs(i - i0) > track.length / 4)
      ?? (i0 + Math.floor(track.length / 2)) % track.length;
    const tangent = (i: number) => {
      const a = track[(i - 5 + track.length) % track.length];
      const b = track[(i + 5) % track.length];
      const dx = b.x - a.x, dz = b.z - a.z;
      const l = Math.hypot(dx, dz) || 1;
      return { x: dx / l, z: dz / l };
    };
    const t0 = tangent(i0);
    const t1 = tangent(i1);
    const dir = t0.x >= t1.x ? t0 : t1;
    bridge = {
      cx: 0, cz: 0, dirx: dir.x, dirz: dir.z,
      halfW: ROAD_HALF + 1.2, ramp: 14.0, height: 3.4,
      upperIdx: dir === t0 ? i0 : i1,
    };
  }
  const terrainHeight = railPass ? passTerrainHeight : map.snowGear ? frostbiteHeight : () => 0;
  const onUpperBranch = (i: number) => {
    if (!bridge) return false;
    const d = Math.abs(i - bridge.upperIdx);
    return Math.min(d, track.length - d) <= 70;
  };
  const bridgeHeight = (along: number) => {
    if (!bridge) return 0;
    const a = Math.abs(along);
    if (a >= bridge.ramp) return 0;
    const t = a / bridge.ramp;
    return bridge.height * (1 - t * t);
  };
  const groundAt = (x: number, z: number, heading: number, trackIdx?: number) => {
    if (railPass) return passDriveHeight(x, z);
    if (!bridge) return terrainHeight(x, z);
    if (trackIdx !== undefined && !onUpperBranch(trackIdx)) return 0;
    const dx = x - bridge.cx, dz = z - bridge.cz;
    const along = dx * bridge.dirx + dz * bridge.dirz;
    const across = dx * -bridge.dirz + dz * bridge.dirx;
    if (Math.abs(across) > bridge.halfW || Math.abs(along) >= bridge.ramp) return 0;
    if (trackIdx === undefined) {
      const fwdX = -Math.sin(heading), fwdZ = -Math.cos(heading);
      if (fwdX * bridge.dirx + fwdZ * bridge.dirz < 0.6) return 0;
    }
    return bridgeHeight(along);
  };

  const cell = 1;
  const dim = Math.ceil(WORLD / cell);
  const grid = new Uint8Array(dim * dim);
  const kerbs = new Uint8Array(dim * dim);
  const gx = (x: number) => Math.floor((x + HALF) / cell);
  /* Road and kerb cells all sit within ROAD_HALF + 0.55 of a track point, so
     the field is stamped point by point with a running nearest-distance
     minimum instead of scanning every track point for every cell: same grid,
     O(track * band) rather than O(cells * track) — an order less work on
     every map switch. */
  const near = new Float64Array(dim * dim).fill(Infinity);
  const band = Math.ceil(ROAD_HALF + 0.55) + 1;
  for (const p of track) {
    const ci = gx(p.x), cj = gx(p.z);
    for (let i = ci - band; i <= ci + band; i++) {
      if (i < 0 || i >= dim) continue;
      const x = i * cell - HALF + cell / 2;
      for (let j = cj - band; j <= cj + band; j++) {
        if (j < 0 || j >= dim) continue;
        const z = j * cell - HALF + cell / 2;
        const d2 = (p.x - x) ** 2 + (p.z - z) ** 2;
        const at = j * dim + i;
        if (d2 < near[at]) near[at] = d2;
      }
    }
  }
  for (let at = 0; at < near.length; at++) {
    const d = Math.sqrt(near[at]);
    if (d < ROAD_HALF) grid[at] = 1;
    if (d >= ROAD_HALF - 1.0 && d <= ROAD_HALF + 0.55) kerbs[at] = 1;
  }
  const roadAt = (x: number, z: number) => {
    const i = gx(x), j = gx(z);
    if (i < 0 || j < 0 || i >= dim || j >= dim) return false;
    return grid[j * dim + i] === 1;
  };
  const kerbAt = (x: number, z: number) => {
    const i = gx(x), j = gx(z);
    if (i < 0 || j < 0 || i >= dim || j >= dim) return false;
    return kerbs[j * dim + i] === 1;
  };
  const nearbyRoad = indexTrackPoints(track);

  const lakes = [map.lake, ...(map.lakes ?? [])].filter(lake => lake !== undefined);
  let waterMask: CanvasRenderingContext2D | undefined;
  if (lakes.length && !map.snowGear) {
    const mask = document.createElement('canvas');
    mask.width = mask.height = PX;
    waterMask = mask.getContext('2d')!;
  }
  const runoff: P2[][] = [];
  const canvas = paintGround(track, map, (i) => {
    const p = track[i];
    return !!bridge && onUpperBranch(i)
      && Math.abs((p.x - bridge.cx) * bridge.dirx + (p.z - bridge.cz) * bridge.dirz) < bridge.ramp;
  }, nearbyRoad, ROAD_HALF, GX, PX, waterMask, map.id === 'interlagos' ? runoff : undefined);
  const groundTex = new THREE.CanvasTexture(canvas);
  groundTex.magFilter = THREE.NearestFilter;
  groundTex.minFilter = THREE.NearestFilter;
  groundTex.generateMipmaps = false;
  groundTex.colorSpace = THREE.SRGBColorSpace;
  groundTex.anisotropy = 4;
  const divisions = railPass ? 192 : map.snowGear ? 64 : 1;
  const groundGeo = new THREE.PlaneGeometry(GX, GX, divisions, divisions);
  if (divisions > 1) {
    const pos = groundGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, terrainHeight(pos.getX(i), -pos.getY(i)));
  }
  const groundMat = new THREE.MeshBasicMaterial({ map: groundTex, toneMapped: false });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.name = 'terrain-surface';
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  group.add(ground);

  const SK = 512;
  const skidCanvas = document.createElement('canvas');
  skidCanvas.width = skidCanvas.height = SK;
  const skidCtx = skidCanvas.getContext('2d')!;
  const skidTex = new THREE.CanvasTexture(skidCanvas);
  skidTex.colorSpace = THREE.SRGBColorSpace;
  const skidGeo = divisions > 1 ? groundGeo.clone() : new THREE.PlaneGeometry(WORLD, WORLD);
  if (divisions > 1) {
    const uv = skidGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, 0.5 + (uv.getX(i) - 0.5) * GX / WORLD, 0.5 + (uv.getY(i) - 0.5) * GX / WORLD);
    }
  }
  const skidMesh = new THREE.Mesh(
    skidGeo,
    new THREE.MeshBasicMaterial({
      map: skidTex, transparent: true, depthWrite: false, opacity: 0.55, toneMapped: false,
    }),
  );
  skidMesh.rotation.x = -Math.PI / 2;
  skidMesh.position.y = 0.008;
  skidMesh.renderOrder = 1;
  group.add(skidMesh);
  let skidDirty = false, skidPending = false, hasSkids = false;

  const addSkid = (x: number, z: number, angle: number, strength: number) => {
    if (skidPending) return;
    skidPending = true;
    const px = ((x + HALF) / WORLD) * SK;
    const py = ((z + HALF) / WORLD) * SK;
    skidCtx.save();
    skidCtx.translate(px, py);
    skidCtx.rotate(-angle);
    skidCtx.fillStyle = `rgba(22,20,24,${Math.min(0.32, 0.12 + strength * 0.25)})`;
    skidCtx.fillRect(-2.2, -5, 2.0, 10);
    skidCtx.fillRect(0.6, -5, 2.0, 10);
    skidCtx.restore();
    hasSkids = true;
    skidDirty = true;
    requestAnimationFrame(() => { skidPending = false; });
  };
  const clearSkid = () => {
    if (!hasSkids) return;
    hasSkids = false;
    skidCtx.clearRect(0, 0, SK, SK);
    skidDirty = true;
  };

  const [pineTex, sakuraTex, palmTex, rockTex, markerTex, tyreTex, bldA, bldB, bldC, shadowTex, fenceTex] = await assetsReady;

  const defs: Record<string, StackDef> = {
    pine: { layers: 18, sheetW: 40, sheetH: 40, worldW: 3.1, lift: 0.125 },
    sakura: { layers: 18, sheetW: 40, sheetH: 40, worldW: 3.1, lift: 0.125 },
    palm: { layers: 18, sheetW: 40, sheetH: 40, worldW: 3.4, lift: 0.135 },
    rock: { layers: 10, sheetW: 28, sheetH: 28, worldW: 1.9, lift: 0.09 },
    lamp: { layers: 26, sheetW: 16, sheetH: 16, worldW: 1.0, lift: 0.075 },
    'harbor-post': { layers: 16, sheetW: 16, sheetH: 16, worldW: 1.0, lift: 0.064 },
    toro: { layers: 24, sheetW: 20, sheetH: 20, worldW: 1.45, lift: 0.077 },
    'slalom-pole': { layers: 23, sheetW: 12, sheetH: 12, worldW: 0.8, lift: 0.064 },
    snowFence: { layers: 17, sheetW: 32, sheetH: 6, worldW: 1.5, lift: 0.064 },
    tyres: { layers: 12, sheetW: 24, sheetH: 24, worldW: 1.5, lift: 0.072 },
    snowpine: { layers: 18, sheetW: 40, sheetH: 40, worldW: 3.1, lift: 0.125 },
    bldA: { layers: 14, sheetW: 64, sheetH: 64, worldW: 7.0, lift: 0.30 },
    bldB: { layers: 14, sheetW: 64, sheetH: 64, worldW: 7.0, lift: 0.30 },
    bldC: { layers: 14, sheetW: 64, sheetH: 64, worldW: 7.0, lift: 0.30 },
  };

  const colliders: Collider[] = [];
  const breaker = map.id === 'breaker' ? buildBreakerYard(track, ROAD_HALF, colliders) : undefined;
  if (breaker) group.add(breaker.group);
  const shadows: Placement[] = [];
  const rnd = mulberry(90210);
  const taken: { x: number; z: number; r: number }[] = [];
  if (map.coastQuirks) taken.push(...coastLandmarkReserve(track, ROAD_HALF));

  const inLake = (x: number, z: number, pad = 1) => {
    for (const lake of [map.lake, ...(map.lakes ?? [])]) {
      if (!lake) continue;
      const dx = (x - lake.x) / (lake.rx + pad);
      const dz = (z - lake.z) / (lake.rz + pad);
      if (dx * dx + dz * dz < 1) return true;
    }
    return false;
  };
  /* Negative space: ground the map deliberately keeps empty. Composition is as
     much about where the dressing stops as where it goes. */
  const openZones = map.dressing?.open ?? [];
  const inOpen = (x: number, z: number) => {
    for (const o of openZones) if ((o.x - x) ** 2 + (o.z - z) ** 2 < o.r * o.r) return true;
    return false;
  };
  const free = (x: number, z: number, r: number, pad = 2.4) => {
    if (Math.abs(x) > HALF - 2 || Math.abs(z) > HALF - 2) return false;
    if (inLake(x, z, 1.5)) return false;
    if (inOpen(x, z)) return false;
    if (nearbyRoad(x, z, ROAD_HALF + pad + r)) return false;
    for (const t of taken) if ((t.x - x) ** 2 + (t.z - z) ** 2 < (t.r + r) ** 2) return false;
    return true;
  };

  const TOWN: [number, number][] = [
    [2, -8], [13, -10], [20, -2], [6, 2], [17, 7], [-2, 6],
    [4, 14], [14, 16], [-6, -2], [22, 26], [-10, 12], [10, 22],
    [-14, -4], [26, 14], [0, 26],
  ];
  const buildings: Placement[][] = [[], [], []];
  const town = map.town ?? TOWN;
  const townCount = map.props?.buildings ?? town.length;
  town.slice(0, townCount).forEach(([x, z], i) => {
    const r = 4.2;
    if (!free(x, z, r)) return;
    const rot = Math.round(rnd() * 3) * (Math.PI / 2) + (rnd() - 0.5) * 0.15;
    buildings[map.coastQuirks ? (i % 2) * 2 : i % 3].push({ x, z, rot, scale: (map.buildingScale ?? 1) * (0.9 + rnd() * 0.25) });
    taken.push({ x, z, r });
    colliders.push({ x, z, r: 4.0 });
    shadows.push({ x, z, rot, scale: 1.35 });
  });

  const pines: Placement[] = [], palms: Placement[] = [], sakuras: Placement[] = [];
  const addTree = (x: number, z: number, palm = false, scale = 0) => {
    if (!free(x, z, 1.5, 0.9)) return false;
    const s = scale > 0 ? scale : 0.85 + rnd() * 0.45;
    if (map.trees === 'sakura') sakuras.push({ x, z, rot: rnd() * 6.28, scale: s });
    else if (palm) palms.push({ x, z, rot: rnd() * 6.28, scale: s });
    else pines.push({ x, z, rot: rnd() * 6.28, scale: s });
    taken.push({ x, z, r: 1.5 });
    colliders.push({ x, z, r: 0.7 });
    shadows.push({ x, z, rot: 0, scale: 1.7 });
    return true;
  };

  const rocks: Placement[] = [];
  const addRock = (x: number, z: number, scale: number) => {
    if (!free(x, z, 1.3)) return false;
    rocks.push({ x, z, rot: rnd() * 6.28, scale });
    taken.push({ x, z, r: 1.3 });
    colliders.push({ x, z, r: 0.7 });
    shadows.push({ x, z, rot: 0, scale: 1.5 });
    return true;
  };

  /* Distances along the centreline, so a planted row can be placed in metres
     from a track point instead of a lap fraction nobody can read. */
  const cum: number[] = [0];
  for (let i = 1; i < track.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(track[i].x - track[i - 1].x, track[i].z - track[i - 1].z));
  }
  const lapLen = cum[cum.length - 1] + Math.hypot(
    track[0].x - track[cum.length - 1].x, track[0].z - track[cum.length - 1].z);
  const indexAt = (m: number) => {
    const d = ((m % lapLen) + lapLen) % lapLen;
    let lo = 0, hi = cum.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < d) lo = mid + 1; else hi = mid;
    }
    return lo;
  };
  const nearestIndex = (x: number, z: number) => {
    let best = 0, bestD = Infinity;
    for (let i = 0; i < track.length; i++) {
      const d = (track[i].x - x) ** 2 + (track[i].z - z) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  };

  const dress = map.dressing;
  /* A row is a line of trees at a fixed offset from the circuit, on a chosen
     side, over a measured stretch: the pine wall on the outside of a corner
     instead of trees that happen to fall near it. */
  for (const row of dress?.rows ?? []) {
    const centre = cum[nearestIndex(row.near[0], row.near[1])];
    const from = centre - row.metres / 2;
    const base = row.scale ?? 1;
    for (let m = from; m <= from + row.metres; m += row.step) {
      const i = indexAt(m + (rnd() - 0.5) * row.step * 0.3);
      const p = edgeAt(track, i, row.side * (row.offset + (rnd() - 0.5) * 1.1));
      addTree(p.x, p.z, !!row.palm, base * (0.9 + rnd() * 0.2));
    }
  }

  /* Authored stands. Each grove grows outward from a dense middle and thins to a
     ragged edge, with a few strays loose in the grass around it, which is what a
     stand of trees looks like from above and what even scatter never does. */
  for (const g of dress?.groves ?? []) {
    const base = g.scale ?? 1;
    for (let k = 0; k < g.n; k++) {
      const core = k < g.n * 0.7;
      const t = core ? 0.12 + rnd() * 0.6 : 0.72 + rnd() * 0.7;
      const a = rnd() * Math.PI * 2;
      const r = g.r * Math.sqrt(t);
      addTree(g.x + Math.cos(a) * r, g.z + Math.sin(a) * r, !!g.palm, base * (0.88 + rnd() * 0.24));
    }
  }

  // Trees: a corridor along the track, then loose woodland clusters in the open.
  // Only for a map that does not plant by hand.
  if (!dress?.groves) {
    for (let i = 0; i < track.length; i += 9) {
      if (rnd() > 0.62) continue;
      const p = track[i];
      const q = track[(i + 4) % track.length];
      const dx = q.x - p.x, dz = q.z - p.z;
      const len = Math.hypot(dx, dz) || 1;
      const side = rnd() > 0.5 ? 1 : -1;
      const out = ROAD_HALF + 1.8 + rnd() * 7.5;
      const x = p.x + (dz / len) * out * side;
      const z = p.z - (dx / len) * out * side;
      const nearLake = map.lake ? Math.hypot(x - map.lake.x, z - map.lake.z) < map.lake.rx + 2 : false;
      const palmChance = map.snow ? 0 : map.trees === 'palm' ? 0.9 : map.trees === 'mixed' ? 0.45 : 0.08;
      addTree(x + (rnd() - 0.5) * 2, z + (rnd() - 0.5) * 2, !map.snow && nearLake ? rnd() > 0.35 : rnd() < palmChance);
    }

    let guard = 0;
    const treeTarget = map.props?.trees ?? Math.round(190 * (map.density ?? 1));
    /* Groves: an even scatter over a big field reads as noise from above. A map
       that asks for groves grows most of its trees in a handful of stands of
       palms and keeps the rest of the ground open lawn. */
    const groveCentres: P2[] = [];
    if (map.groves) {
      for (let a = 0; a < 400 && groveCentres.length < 8; a++) {
        const x = (rnd() - 0.5) * (WORLD - 40);
        const z = (rnd() - 0.5) * (WORLD - 40);
        if (nearbyRoad(x, z, ROAD_HALF + 16)) continue;
        if (inLake(x, z, 8)) continue;
        if (groveCentres.some((c) => Math.hypot(c.x - x, c.z - z) < 56)) continue;
        groveCentres.push({ x, z });
      }
    }
    while (pines.length + palms.length + sakuras.length < treeTarget && guard++ < 3000) {
      let x = (rnd() - 0.5) * (WORLD - 8);
      let z = (rnd() - 0.5) * (WORLD - 8);
      if (groveCentres.length && rnd() < 0.78) {
        const c = groveCentres[(rnd() * groveCentres.length) | 0];
        const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 30;
        x = c.x + Math.cos(a) * r;
        z = c.z + Math.sin(a) * r;
      }
      const palmChance = map.snow ? 0 : map.trees === 'palm' ? 0.9 : map.trees === 'mixed' ? 0.45 : 0.08;
      const nearLake = map.lake ? Math.hypot(x - map.lake.x, z - map.lake.z) < map.lake.rx + 3 : false;
      addTree(x, z, !map.snow && nearLake ? rnd() > 0.35 : rnd() < palmChance);
    }
  }

  /* Rock beds: a cluster where the ground says so, none anywhere else. */
  for (const b of dress?.beds ?? []) {
    for (let k = 0; k < b.n; k++) {
      const a = rnd() * Math.PI * 2, r = b.r * Math.sqrt(rnd());
      addRock(b.x + Math.cos(a) * r, b.z + Math.sin(a) * r,
        (b.scale ?? 1) * (0.7 + rnd() * 0.7));
    }
  }
  if (!dress?.beds) {
    const rockCount = map.props?.rocks ?? 34;
    for (let i = 0; i < rockCount; i++) {
      const x = (rnd() - 0.5) * (WORLD - 10);
      const z = (rnd() - 0.5) * (WORLD - 10);
      addRock(x, z, (0.7 + rnd() * 0.7) * (map.props?.rockScale ?? 1));
    }
  }

  const tyres: Placement[] = [];
  const n = track.length;
  for (let i = 0; i < n; i += 14) {
    const a = track[(i - 8 + n) % n], b = track[i], c = track[(i + 8) % n];
    const v1x = b.x - a.x, v1z = b.z - a.z, v2x = c.x - b.x, v2z = c.z - b.z;
    const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
    const curv = (v1x * v2z - v1z * v2x) / (l1 * l2);
    if (Math.abs(curv) < 0.14) continue;
    if (tyres.some((t) => (t.x - b.x) ** 2 + (t.z - b.z) ** 2 < 64)) continue;
    const nx = v1z / l1, nz = -v1x / l1;
    const side = curv > 0 ? 1 : -1;
    for (let k = -2; k <= 2; k++) {
      let bx = b.x + nx * side * (ROAD_HALF + 1.1) + (v1x / l1) * k * 1.5;
      let bz = b.z + nz * side * (ROAD_HALF + 1.1) + (v1z / l1) * k * 1.5;
      /* a bend leans toward its own marker, so the flat offset alone does not
         keep the stack off the racing surface: the whole footprint — slice,
         shadow and collider ring — must clear the road band. The stack steps
         back along the normal until it clears, and a corner too tight to hold
         it simply goes unmarked rather than putting a tyre on the kerb */
      const need = ROAD_HALF + 0.15 + 0.95;
      const shortBy = (x: number, z: number) => {
        let md = Infinity;
        for (const p of track) {
          const dd = (p.x - x) ** 2 + (p.z - z) ** 2;
          if (dd < md) md = dd;
        }
        return need - Math.sqrt(md);
      };
      let deficit = shortBy(bx, bz);
      if (deficit > 0) {
        bx += nx * side * deficit;
        bz += nz * side * deficit;
        deficit = shortBy(bx, bz);
      }
      if (deficit > 0) continue;
      tyres.push({ x: bx, z: bz, rot: rnd() * 6.28, scale: 0.95 + rnd() * 0.15 });
      colliders.push({ x: bx, z: bz, r: 0.62 });
      shadows.push({ x: bx, z: bz, rot: 0, scale: 0.9 });
    }
  }

  const snowFences: Placement[] = [];
  // a fence across a gap the circuit leaves open: without it a car can drive
  // between two branches and skip the road that runs between them
  for (const [ax, az, bx, bz] of map.fences ?? []) {
    const dx = bx - ax;
    const dz = bz - az;
    const span = Math.hypot(dx, dz);
    const inset = ROAD_HALF + 1.3;   // stop clear of both roads
    if (span <= inset * 2) continue;
    const ux = dx / span;
    const uz = dz / span;
    const run = span - inset * 2;
    const steps = Math.max(1, Math.round(run / defs.snowFence.worldW));
    const spacing = run / steps;
    const rot = Math.atan2(-dz, dx);
    for (let k = 0; k <= steps; k++) {
      const f = inset + spacing * k;
      const x = ax + ux * f;
      const z = az + uz * f;
      const shadowRot = rnd() * 6.28;
      const shadowScale = 0.75 + rnd() * 0.15;
      snowFences.push({ x, z, rot, scale: spacing / defs.snowFence.worldW });
      colliders.push({ x, z, r: 0.62 });
      shadows.push({ x, z, rot: shadowRot, scale: shadowScale });
    }
  }

  /* A tyre barrier along every lakeshore the circuit runs beside. The lakes
     are what this map is named for, so the water gets an edge you can read at
     speed instead of a painted smudge behind the grass. The wall is dense —
     a tyre every metre of rim, not a dotted line — and where the road runs
     closest a second rank stands behind the first, so the wall reads as a
     wall following the curve. The jetty keeps a landing: the wall parts
     for it. */
  if (map.shoreBarriers) {
    for (const lake of map.lakes ?? []) {
      const ca = Math.cos(0.35), sa = Math.sin(0.35);
      const steps = Math.max(24, Math.round((lake.rx + lake.rz) * 3.2));
      for (let s = 0; s < steps; s++) {
        const t = (s / steps) * Math.PI * 2;
        const u = Math.cos(t) * lake.rx, v = Math.sin(t) * lake.rz;
        const x = lake.x + u * ca - v * sa;
        const z = lake.z + u * sa + v * ca;
        // only where the racing line can see the water, and never on tarmac
        if (!nearbyRoad(x, z, ROAD_HALF + 18)) continue;
        if (nearbyRoad(x, z, ROAD_HALF + 1.2)) continue;
        // the jetty walks out over the water here: leave it a landing
        if (map.jetty && Math.hypot(x - map.jetty.x, z - map.jetty.z) < 4.5) continue;
        if (tyres.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < 0.9 * 0.9)) continue;
        tyres.push({ x, z, rot: rnd() * 6.28, scale: 0.95 + rnd() * 0.15 });
        colliders.push({ x, z, r: 0.62 });
        shadows.push({ x, z, rot: 0, scale: 0.9 });
        // the road runs closest here: a second rank behind, off the radial,
        // gives the wall its depth where the corner leans on it
        if (nearbyRoad(x, z, ROAD_HALF + 9)) {
          const bx = x + (x - lake.x) * 0.05, bz = z + (z - lake.z) * 0.05;
          if (!nearbyRoad(bx, bz, ROAD_HALF + 1.2)
            && !tyres.some((o) => (o.x - bx) ** 2 + (o.z - bz) ** 2 < 0.9 * 0.9)) {
            tyres.push({ x: bx, z: bz, rot: rnd() * 6.28, scale: 0.95 + rnd() * 0.15 });
            colliders.push({ x: bx, z: bz, r: 0.62 });
            shadows.push({ x: bx, z: bz, rot: 0, scale: 0.9 });
          }
        }
      }
    }
  }

  /* Every hand-built prop is a box. A box is recorded here as an empty node
     carrying its size and colour, and the whole furniture layer is baked into
     one instanced mesh per colour at the end: the gantry, the stands, the torii
     and the pit wall were several hundred draw calls between them. */
  const matCache = new Map<number, THREE.MeshBasicMaterial>();
  const basic = (color: number) => {
    let m = matCache.get(color);
    if (!m) {
      m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
      matCache.set(color, m);
    }
    return m;
  };
  const addBox = (g: THREE.Group, w: number, h: number, d: number, color: number,
    x: number, y: number, z: number) => {
    const o = new THREE.Object3D();
    o.userData.box = { w, h, d, color };
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  const bakeBoxes = (root: THREE.Object3D) => {
    const byColor = new Map<number, THREE.Matrix4[]>();
    const marked: THREE.Object3D[] = [];
    const chunks: { matrix: THREE.Matrix4; color: number }[] = [];
    root.traverse((o) => {
      const box = o.userData.box as { w: number; h: number; d: number; color: number } | undefined;
      if (!box) return;
      marked.push(o);
      o.updateWorldMatrix(true, false);
      const s = new THREE.Matrix4().makeScale(box.w, box.h, box.d);
      const m = new THREE.Matrix4().multiplyMatrices(o.matrixWorld, s);
      if (map.id === 'interlagos') {
        chunks.push({ matrix: m, color: box.color });
        return;
      }
      const list = byColor.get(box.color);
      if (list) list.push(m); else byColor.set(box.color, [m]);
    });
    for (const o of marked) o.removeFromParent();
    if (chunks.length) root.add(bakeInterlagosChunks(chunks));
    for (const [color, mats] of byColor) {
      const mesh = new THREE.InstancedMesh(UNIT_BOX, basic(color), mats.length);
      mats.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.frustumCulled = false;
      root.add(mesh);
    }
  };

  const character = map.id === 'interlagos' ? new THREE.Group() : undefined;
  const characterGeometry = character && new THREE.BoxGeometry(1, 1, 1);
  const characterMaterial = character && new THREE.MeshBasicMaterial();
  if (character) {
    character.name = 'interlagos-character';
    group.add(character);
  }

  if (map.grandstands) {
    let ccx = 0, ccz = 0;
    for (const p of track) { ccx += p.x; ccz += p.z; }
    ccx /= track.length; ccz /= track.length;
    const standStart = startIndex(track, map);
    const seatColours = character ? [0x25724e, 0xdbb342, 0x42617a] : [0xe0513f, 0xf2eee1, 0x2b6d7a];
    const headingAt = (i: number) => {
      const p = track[i % track.length], q = track[(i + 1) % track.length];
      return Math.atan2(q.z - p.z, q.x - p.x);
    };
    // How far the start/finish straight runs before it bends, so the stands
    // line that straight however long the lap is instead of landing wherever a
    // fixed index offset happens to fall.
    const h0 = headingAt(standStart);
    let run = 0;
    while (run < 400) {
      let d = Math.abs(headingAt(standStart + run) - h0) % (Math.PI * 2);
      if (d > Math.PI) d = Math.PI * 2 - d;
      if (d > 0.16) break;
      run++;
    }
    const stand = (i: number, k: number) => {
      i %= track.length;
      const p = track[i], q = track[(i + 6) % track.length];
      const dx = q.x - p.x, dz = q.z - p.z;
      const len = Math.hypot(dx, dz) || 1;
      const nx = dz / len, nz = -dx / len;
      const a = Math.hypot(p.x + nx * 4 - ccx, p.z + nz * 4 - ccz);
      const b = Math.hypot(p.x - nx * 4 - ccx, p.z - nz * 4 - ccz);
      const side = a > b ? 1 : -1;
      const x = p.x + nx * side * (ROAD_HALF + 7.4);
      const z = p.z + nz * side * (ROAD_HALF + 7.4);
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = Math.atan2(dx, dz);
      addBox(g, 6.2, 0.30, 13.5, 0x5a5a62, 0, 0.15, 0);
      for (let row = 0; row < 4; row++) {
        const rx = side * (-1.9 + row * 1.2);
        addBox(g, 1.25, 0.45, 12.6, seatColours[(row + k) % 3], rx, 0.55 + row * 0.46, 0);
      }
      addBox(g, 0.40, 1.35, 13.6, 0x2b2d33, side * 3.0, 0.68, 0);
      addBox(g, 0.14, 0.70, 7.0, 0xe0513f, side * -3.0, 1.45, 0);
      addBox(g, 0.10, 0.18, 13.4, 0xf2eee1, side * 3.0, 1.40, 0);
      if (characterGeometry && characterMaterial) {
        const crowd = buildInterlagosModel('Arquibancada crowd', (box) => {
          const shirts = [0xffcf36, 0x39b868, 0xffe9be, 0x2c70b7, 0xec8348];
          for (let row = 0; row < 4; row++) {
            for (let seat = 0; seat < 25; seat++) {
              if (seat === 8 || seat === 17) continue;
              const rx = side * (-1.9 + row * 1.2);
              const y = 0.775 + row * 0.46, z = (seat - 12) * 0.49;
              const shirt = shirts[(seat * 7 + row * 3 + k) % shirts.length];
              const bob = (seat * 11 + row * 5) % 4 * 0.057;
              box(0.28, 0.34 + bob, 0.39, shirt, rx, y + 0.17 + bob / 2, z);
              box(0.22, 0.23, 0.23, (seat + row) % 2 ? 0xeec49a : 0xa16442, rx, y + 0.45 + bob, z);
              if (seat % 6 === row) box(0.14, 0.33, 0.12, shirt, rx - side * 0.06, y + 0.45, z + 0.22);
            }
          }
          for (const z of [-4.2, -0.45, 3.8]) {
            const flag = (w: number, h: number, d: number, color: number, fx: number, fy: number, fz: number) =>
              box(d, h, w, color, side * (2.56 - fz), fy, z + fx);
            brazilFlag(flag, 0, 2.82, 0, k % 2 ? -1 : 1);
          }
          for (const [i, z] of [-4.32, 0, 4.32].entries()) {
            const colors = [0x0b8053, 0x3969a1, 0xe4b92e];
            box(0.12, 0.61, 2.15, colors[(i + k) % 3], -side * 3.11, 1.49, z);
            for (let stripe = -2; stripe <= 2; stripe++)
              box(0.04, 0.18 + (stripe & 1) * 0.14, 0.22, 0xf6e9bf, -side * 3.18, 1.48, z + stripe * 0.35);
          }
        }, characterGeometry, characterMaterial);
        g.add(crowd);
      }
      group.add(g);
      colliders.push({ x, z, r: 7.0 });
    };
    const blocks = Math.max(3, Math.min(7, Math.round(run / 16)));
    const spread = run >= 24 ? run : track.length;
    for (let k = 0; k < blocks; k++) {
      stand(standStart + Math.round(spread * (0.06 + (0.88 * k) / (blocks - 1))), k);
    }
  }

  if (map.armco) {
    const pieces: { x: number; z: number; rot: number; len: number }[] = [];
    const stride = Math.max(1, Math.round((2 * (track.length - 1)) / lapLen));
    const capHalfWidth = 0.09;
    const tyreHalfDiagonal = defs.tyres.worldW / Math.SQRT2;
    const overlap = 0.06;
    for (let i = 0; i < track.length - 1; i += stride) {
      const i2 = Math.min(i + stride, track.length - 1) % (track.length - 1);
      for (const side of [-1, 1]) {
        const a = edgeAt(track, i, side * (ROAD_HALF + 1.15));
        const b = edgeAt(track, i2, side * (ROAD_HALF + 1.15));
        // where the offset path folds over itself the rail would stand on the
        // tarmac: drop those pieces and leave the corner to the tyres
        if (nearbyRoad(a.x, a.z, ROAD_HALF + 0.6)) continue;
        if (nearbyRoad(b.x, b.z, ROAD_HALF + 0.6)) continue;
        const dx = b.x - a.x, dz = b.z - a.z;
        const len = Math.hypot(dx, dz);
        if (len < 0.3) continue;
        if (tyres.some((t) => {
          const along = THREE.MathUtils.clamp(
            ((t.x - a.x) * dx + (t.z - a.z) * dz) / (len * len), -overlap, 1 + overlap,
          );
          const clearance = tyreHalfDiagonal * t.scale + capHalfWidth;
          return (t.x - a.x - dx * along) ** 2 + (t.z - a.z - dz * along) ** 2 < clearance ** 2;
        })) continue;
        pieces.push({
          x: (a.x + b.x) / 2, z: (a.z + b.z) / 2,
          rot: Math.atan2(dx, dz), len: len * (1 + 2 * overlap),
        });
      }
    }
    const railGeo = new THREE.BoxGeometry(0.12, 0.46, 1);
    const capGeo = new THREE.BoxGeometry(2 * capHalfWidth, 0.08, 1);
    const rails = new THREE.InstancedMesh(railGeo, basic(0xb9bec4), pieces.length);
    const caps = new THREE.InstancedMesh(capGeo, basic(0xeef0ec), pieces.length);
    const dummy = new THREE.Object3D();
    pieces.forEach((p, i) => {
      dummy.position.set(p.x, 0.40, p.z);
      dummy.rotation.set(0, p.rot, 0);
      dummy.scale.set(1, 1, p.len);
      dummy.updateMatrix();
      rails.setMatrixAt(i, dummy.matrix);
      dummy.position.y = 0.66;
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);
      colliders.push({ x: p.x, z: p.z, r: 0.8 });
    });
    rails.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
    group.add(rails, caps);
  }

  /* The jetty makes the lake a coast: planks on piles running out from the
     beach, with a lantern on the end of it. */
  if (map.jetty) {
    const j = map.jetty;
    const g = new THREE.Group();
    g.position.set(j.x, 0, j.z);
    g.rotation.y = j.rot;
    const plank = 0x9a7a52, pile = 0x6b5236;
    addBox(g, 2.0, 0.20, j.len, plank, 0, 0.62, j.len / 2);
    for (const sx of [-0.8, 0.8]) {
      for (let z = 0.8; z < j.len; z += 1.8) {
        addBox(g, 0.18, 0.85, 0.18, pile, sx, 0.3, z);
      }
    }
    // a mooring bollard at the end, low and out of the sight line: no lamp post,
    // the jetty is a quiet walk and a lamp on it reads as a pylon on the shore
    addBox(g, 0.30, 0.42, 0.30, pile, 0.75, 0.83, j.len - 0.5);
    group.add(g);
  }

  /* The quay. Where the circuit runs beside its lake, the shore is a working
     edge: tall creosote posts with cream caps march through the shallows along
     the waterline, close enough to the racing line to be read at speed and to
     be hit by a drift that runs wide. That line of posts is the wall the lake
     is read against, and the map's signature. */
  for (const lk of map.pylonWall ? [map.lake, ...(map.lakes ?? [])] : []) {
    if (!lk) continue;
    const ca = Math.cos(0.35), sa = Math.sin(0.35);
    // one post every ~3.9 m of waterline, standing just inside it
    const stepT = 3.9 / Math.max(lk.rx - 2, lk.rz - 1.8);
    for (let t = 0; t < Math.PI * 2 - stepT * 0.5; t += stepT) {
      const wx = lk.x + Math.cos(t) * (lk.rx - 2) * 0.965 * ca
        - Math.sin(t) * (lk.rz - 1.8) * 0.965 * sa;
      const wz = lk.z + Math.cos(t) * (lk.rx - 2) * 0.965 * sa
        + Math.sin(t) * (lk.rz - 1.8) * 0.965 * ca;
      // only the stretch the racing line can see, and never on the verge
      if (!nearbyRoad(wx, wz, ROAD_HALF + 17)) continue;
      if (nearbyRoad(wx, wz, ROAD_HALF + 0.7)) continue;
      const g = new THREE.Group();
      const h = 3.1 + rnd() * 1.2;
      g.position.set(wx, 0, wz);
      g.rotation.y = rnd() * 6.28;
      const post = 0x2c2620, cream = 0xe9e4cf;
      addBox(g, 0.36, h, 0.36, post, 0, h / 2, 0);
      addBox(g, 0.46, 0.34, 0.46, cream, 0, h - 0.5, 0);
      group.add(g);
      colliders.push({ x: wx, z: wz, r: 0.45 });
      shadows.push({ x: wx, z: wz, rot: 0, scale: 0.5 });
    }
  }

  const coastQuirks = map.coastQuirks ? buildCoastQuirks({
    group, track, roadHalf: ROAD_HALF, half: HALF,
    water: lakes,
    cum, indexAt, nearestIndex, nearbyRoad, colliders, taken, shadows, addBox,
  }) : undefined;
  const updateWater = waterMask
    ? animateWater(groundMat, waterMask.canvas, GX, lakes, map.id === 'coast', coastQuirks?.rippleBoats ?? [])
    : undefined;

  /* Cacti: a desert garden in three species, built from the same flat box and
     colour vocabulary as the buttes below rather than from a light. Every prop
     on the map is lit from local +x, so a trunk is drawn as a sunlit face, a
     mid face and a shaded one, and the ribs are the seams between them: the
     silhouette reads at a hundred metres and keeps reading up close. */
  if (map.cacti) {
    const SUN = 0x83a555, MID = 0x4f7d3f, SHADE = 0x3c6330;
    const DEEP = 0x2a4626, RIM = 0xa9c46b, BLOOM = 0xf2e4ab;
    // the ground wears the mesas' own sand and scree, so it costs no new material
    const DUST = 0xd8a877, PEBBLE = 0xb08a63;

    /* The cacti are hand-placed, so their detail has to come from the index:
       the shared rnd() stream belongs to the dressing that runs after this and
       spending it here would move every rock on the map. */
    const hsh = (n: number) => {
      let x = (n * 2654435761 + 0x9e3779b9) >>> 0;
      x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d) >>> 0;
      return (x ^ (x >>> 12)) >>> 0;
    };
    const frac = (n: number) => (hsh(n) % 1000) / 1000;

    /* One ribbed upright: a mid core with a sunlit and a shaded face laid over
       it, plus the crease and the rim light a rib shows when the camera is
       close. Returns the height it reaches. */
    const column = (g: THREE.Group, cx: number, cz: number, w: number, d: number,
      y0: number, h: number) => {
      addBox(g, w * 0.54, h, d, MID, cx, y0 + h / 2, cz);
      addBox(g, w * 0.34, h, d * 0.92, SUN, cx + w * 0.3, y0 + h / 2, cz);
      addBox(g, w * 0.34, h, d * 0.92, SHADE, cx - w * 0.3, y0 + h / 2, cz);
      addBox(g, w * 0.09, h * 0.98, 0.14, DEEP, cx - w * 0.1, y0 + h / 2, cz - d * 0.48);
      addBox(g, w * 0.07, h * 0.94, 0.12, RIM, cx + w * 0.34, y0 + h / 2, cz - d * 0.46);
      return y0 + h;
    };

    /* The crown: a sunlit shoulder, a domed cap, and one bright rib edge. */
    const crown = (g: THREE.Group, cx: number, cz: number, w: number, d: number, y: number) => {
      addBox(g, w * 1.02, 0.22, d * 1.02, SUN, cx, y + 0.11, cz);
      addBox(g, w * 0.68, 0.26, d * 0.68, MID, cx, y + 0.35, cz);
      addBox(g, w * 0.34, 0.13, d * 0.34, RIM, cx + w * 0.08, y + 0.53, cz);
      return y + 0.6;
    };

    /* An arm leaves the trunk along a shoulder that sags outward, then turns up
       into a forearm ribbed like the column and a blunt hand. The bend is a
       staircase of boxes, which is how a box-drawn branch curves; the lit face
       is always the outer one, or the arm reads as a smudge against the trunk. */
    const arm = (g: THREE.Group, side: number, yJoin: number, out: number, rise: number,
      sw: number) => {
      const t = 0.46;
      /* `sw` walks the arm out of the trunk's own plane as it reaches: an arm
         that grows in the x-y plane alone disappears edge-on from the chase
         camera, and the cactus it belongs to reads as a slab. */
      const z1 = out * 0.28 * sw, z2 = out * 0.62 * sw, zf = out * 0.82 * sw;
      addBox(g, out * 0.62, t * 0.9, t * 0.9, MID, side * (0.3 + out * 0.3), yJoin, z1);
      addBox(g, out * 0.44, t * 0.76, t * 0.76, MID, side * (0.3 + out * 0.76), yJoin - 0.08, z2);
      const xf = side * (0.3 + out * 0.92);
      const y0 = yJoin - 0.12;
      addBox(g, t * 0.54, rise, t, MID, xf, y0 + rise / 2, zf);
      addBox(g, t * 0.34, rise, t * 0.92, SUN, xf + side * 0.14, y0 + rise / 2, zf);
      addBox(g, t * 0.34, rise, t * 0.92, SHADE, xf - side * 0.14, y0 + rise / 2, zf);
      addBox(g, t * 1.02, 0.18, t * 1.02, SUN, xf + side * 0.02, y0 + rise + 0.05, zf);
      addBox(g, t * 0.5, 0.1, t * 0.5, RIM, xf + side * 0.04, y0 + rise + 0.19, zf);
    };

    /* Pale blossom at a crown or a hand: one warm note on an otherwise all-green
       prop, and the detail that tells a saguaro from a palm at distance. */
    const blossom = (g: THREE.Group, cx: number, cy: number, cz: number, n: number, seed: number) => {
      for (let k = 0; k < n; k++) {
        const a = frac(seed + k * 7) * 6.283;
        const r = 0.06 + frac(seed + k * 13) * 0.14;
        addBox(g, 0.16, 0.13, 0.16, BLOOM, cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r);
      }
    };

    /* The ground a cactus stands in: the shade it holds at its root, a few
       stones kicked loose and the dead stub of something older. The patch is
       the sand the map is made of one tone down, the way every shadow in this
       world is drawn, and it stays inside the plant's own footprint so it reads
       as ground and never as a plinth. */
    const apron = (g: THREE.Group, w: number, seed: number) => {
      const a0 = frac(seed + 7) * 6.283;
      addBox(g, w * 0.66, 0.07, w * 0.54, PEBBLE, 0, 0.035, 0);
      addBox(g, w * 0.34, 0.06, w * 0.3, PEBBLE,
        Math.cos(a0) * w * 0.2, 0.06, Math.sin(a0) * w * 0.16);
      for (let k = 0; k < 3; k++) {
        const a = frac(seed + k * 17) * 6.283;
        const r = w * (0.4 + frac(seed + k * 23) * 0.26);
        const s = 0.17 + frac(seed + k * 29) * 0.12;
        addBox(g, s, 0.14, s * 0.86, k === 1 ? DUST : PEBBLE,
          Math.cos(a) * r, 0.1, Math.sin(a) * r * 0.8);
      }
      const a = frac(seed + 41) * 6.283;
      addBox(g, 0.12, 0.36, 0.11, DUST, Math.cos(a) * w * 0.5, 0.18, Math.sin(a) * w * 0.42);
      addBox(g, 0.09, 0.13, 0.09, PEBBLE, Math.cos(a) * w * 0.5 + 0.1, 0.29, Math.sin(a) * w * 0.42);
    };

    /* A barrel: a squat drum stepped in from a broad foot to a lit dome. The
       tiers are each tall enough to be a step and wide enough to be seen, so
       the box reads as round from the chase camera without a light. */
    const drum = (g: THREE.Group, cx: number, cz: number, w: number, h: number) => {
      // the foot sits in its own shade, then four tiers step in and lighten
      addBox(g, w * 1.06, 0.1, w * 1.06, DEEP, cx, 0.05, cz);
      const tiers = [
        { f: 1, share: 0.42, core: MID, dark: SHADE, lit: SUN },
        { f: 0.84, share: 0.3, core: MID, dark: SHADE, lit: SUN },
        { f: 0.64, share: 0.2, core: MID, dark: SHADE, lit: SUN },
        { f: 0.42, share: 0.12, core: SUN, dark: MID, lit: RIM },
      ];
      let y = 0.1;
      for (const t of tiers) {
        const bw = w * t.f, bh = h * t.share;
        addBox(g, bw * 0.54, bh, bw, t.core, cx, y + bh / 2, cz);
        addBox(g, bw * 0.34, bh, bw * 0.92, t.lit, cx + bw * 0.3, y + bh / 2, cz);
        addBox(g, bw * 0.34, bh, bw * 0.92, t.dark, cx - bw * 0.3, y + bh / 2, cz);
        // the rib crease, off centre on the face the camera gets
        addBox(g, bw * 0.09, bh * 0.9, 0.13, DEEP, cx + bw * 0.1, y + bh / 2, cz - bw * 0.47);
        y += bh;
      }
      addBox(g, w * 0.2, 0.07, w * 0.2, RIM, cx, y + 0.03, cz);
    };

    map.cacti.forEach((c, i) => {
      const g = new THREE.Group();
      g.position.set(c.x, 0, c.z);
      g.rotation.y = c.rot;
      g.scale.setScalar(c.scale);
      const seed = hsh(i * 7919 + 13);
      const kind = c.saguaro ? 0 : hsh(i * 2654435761 + 19) % 3;
      if (kind === 0) {
        // the saguaro the map is known for: two arms, set at different heights
        // and reaching in different directions, so no camera angle gets both
        // edge-on at once
        const w = 0.84;
        const h = 3.0 + frac(seed) * 0.6;
        const top = column(g, 0, 0, w, w, 0, h);
        crown(g, 0, 0, w, w, top);
        const hi = frac(seed + 8) > 0.5 ? 1 : -1;
        arm(g, hi, h * (0.58 + frac(seed + 2) * 0.08), 0.62 + frac(seed + 4) * 0.2,
          h * (0.3 + frac(seed + 6) * 0.12), 0.3 + frac(seed + 11) * 0.5);
        arm(g, -hi, h * (0.42 + frac(seed + 3) * 0.08), 0.66 + frac(seed + 5) * 0.2,
          h * (0.36 + frac(seed + 7) * 0.1), -(0.25 + frac(seed + 12) * 0.45));
        if (hsh(seed) % 2 === 0) blossom(g, 0, top + 0.62, 0, 3 + (hsh(seed + 1) % 2), seed);
        apron(g, 1.9, seed);
      } else if (kind === 1) {
        // the lean one: shorter, one arm, grown into the light in a staircase
        const w = 0.82;
        const h = 2.0 + frac(seed) * 0.6;
        const lean = (frac(seed + 1) - 0.5) * 0.9;
        const segs = 3;
        for (let s = 0; s < segs; s++) {
          const sh = h / segs;
          column(g, lean * 0.16 * s, 0, w * (1 - s * 0.07), w * (1 - s * 0.07), s * sh, sh + 0.03);
        }
        const off = lean * 0.32;
        const top = crown(g, off, 0, w * 0.8, w * 0.8, h);
        arm(g, lean >= 0 ? -1 : 1, h * (0.5 + frac(seed + 2) * 0.1), 0.44 + frac(seed + 3) * 0.16,
          h * (0.32 + frac(seed + 4) * 0.14), (frac(seed + 6) - 0.5) * 0.5);
        blossom(g, off, top + 0.06, 0, 3 + (hsh(seed + 5) % 2), seed);
        apron(g, 1.5, seed);
      } else {
        // the barrel and the fingers it has thrown up: a squat round mass with
        // uprights through it reads as cactus at speed, where a lone drum on
        // its own reads as a crate
        const w = 0.7 + frac(seed) * 0.16;
        const dh = 0.76 + frac(seed + 1) * 0.18;
        const fingers = 3 + (hsh(seed + 9) % 2);
        for (let k = 0; k < fingers; k++) {
          const a = (k / fingers) * 6.283 + frac(seed + k * 5) * 0.7;
          // the fingers rise out of the drum's own shoulder, not around it: a
          // ring of uprights standing clear of the drum reads as a table
          const r = w * (0.44 + frac(seed + k * 7) * 0.3);
          const fh = 0.66 + frac(seed + k * 11) * 0.8;
          const fx = Math.cos(a) * r, fz = Math.sin(a) * r * 0.85;
          const top = column(g, fx, fz, w * 0.5, w * 0.5, 0, fh);
          addBox(g, w * 0.5, 0.14, w * 0.5, SUN, fx, top + 0.07, fz);
          addBox(g, w * 0.32, 0.12, w * 0.32, MID, fx, top + 0.19, fz);
          addBox(g, w * 0.18, 0.08, w * 0.18, RIM, fx + w * 0.04, top + 0.28, fz);
          // the flower rides the tallest fingers, where it is seen
          if (fh > 1.12) blossom(g, fx, top + 0.36, fz, 2 + (hsh(seed + k) % 2), seed + k * 3);
        }
        drum(g, 0, 0, w, dh);
        apron(g, 1.6, seed);
      }
      group.add(g);
      colliders.push({ x: c.x, z: c.z, r: 0.7 });
    });
  }

  /* Buttes: stepped strata with a talus skirt. */
  if (map.mesas) {
    for (const m of map.mesas) {
      const g = new THREE.Group();
      g.position.set(m.x, 0, m.z);
      g.rotation.y = m.rot;
      const strata = [0xb56645, 0x9f5038, 0xc67c52, 0xb16342];
      const tiers = 4;
      const band = m.h / tiers;
      for (let i = 0; i < tiers; i++) {
        // each tier weathers to its own footprint, so the silhouette is rock
        // and not a staircase
        const f = 1 - i * 0.11;
        const wx = (i % 2 ? 1.08 : 0.92) * f;
        const wz = (i % 2 ? 0.88 : 1.04) * f;
        const x = (i % 2 ? -0.05 : 0.06) * m.r;
        const z = (i % 2 ? 0.05 : -0.06) * m.r;
        const w = m.r * 2 * wx, d = m.r * 1.55 * wz;
        const seam = (i % 2 ? 0.48 : 0.37) * band;
        const layers = map.id === 'mesa' ? [
          [seam - band * 0.16, strata[i]],
          [band * 0.16, 0xe5ab75],
          [band * 0.10, 0x833f34],
          [band - seam - band * 0.10, strata[i]],
        ] : [[band, strata[i]]];
        let y = band * i;
        for (const [h, color] of layers) {
          addBox(g, w, h, d, color, x, y + h / 2, z);
          y += h;
        }
      }
      addBox(g, m.r * 2 * 0.72, 0.5, m.r * 1.55 * 0.72, 0xd79566, 0, m.h + 0.25, 0);
      /* talus: the scree apron the rock has shed, with a few slabs come loose.
         The racing surface is sacred ground, and the road band is the union of
         discs around the centreline samples — so a piece is clear exactly when
         every sample stands far enough off the piece's rectangle: true
         point-to-rect distance in the butte's own frame, not boundary samples
         (a curved road slips between samples). A piece that would touch the
         kerb is not shed at all, and the apron shrinks until it clears — a
         butte that cannot shed clear sheds nothing */
      {
        const ca = Math.cos(m.rot), sa = Math.sin(m.rot);
        /* world → the piece's local frame: the inverse of the group's own
           Y-rotation (x' = x·cosθ + z·sinθ, z' = −x·sinθ + z·cosθ forward, so
           lx = dx·cosθ − dz·sinθ, lz = dx·sinθ + dz·cosθ back). The sign of the
           sine is the whole check: flipped, it verifies the mirrored piece
           while the drawn one goes onto the road */
        const clear = (ox: number, oz: number, hx: number, hz: number) => track.every((p) => {
          const dx = p.x - m.x, dz = p.z - m.z;
          const lx = dx * ca - dz * sa;
          const lz = dx * sa + dz * ca;
          const qx = Math.max(Math.abs(lx - ox) - hx, 0);
          const qz = Math.max(Math.abs(lz - oz) - hz, 0);
          return Math.hypot(qx, qz) >= ROAD_HALF + 0.7;
        });
        let ax = m.r * 1.25, az = m.r;
        while (ax > m.r * 0.5 && !clear(0, 0, ax, az)) { ax *= 0.85; az *= 0.85; }
        if (clear(0, 0, ax, az)) addBox(g, ax * 2, 0.5, az * 2, 0xb08a63, 0, 0.25, 0);
        if (clear(-m.r * 0.9, m.r * 0.6, m.r * 0.45, m.r * 0.35))
          addBox(g, m.r * 0.9, 0.8, m.r * 0.7, 0xa07a52, -m.r * 0.9, 0.4, m.r * 0.6);
        if (clear(m.r * 1.05, -m.r * 0.5, m.r * 0.3, m.r * 0.25))
          addBox(g, m.r * 0.6, 0.55, m.r * 0.5, 0xb08a63, m.r * 1.05, 0.28, -m.r * 0.5);
      }
      group.add(g);
      // the footprint is solid: the car must not drive into the rock face
      for (let a = 0; a < 6; a++) {
        const t = (a / 6) * Math.PI * 2;
        colliders.push({
          x: m.x + Math.cos(t) * m.r * 0.8,
          z: m.z + Math.sin(t) * m.r * 0.62,
          r: m.r * 0.42,
        });
      }
    }
  }

  let updateArch: ((racer?: P2) => void) | undefined;
  if (map.rockArch) {
    const i = nearestIndex(...map.rockArch.near);
    const p = track[i];
    const edge = edgeAt(track, i, 1);
    const g = new THREE.Group();
    g.name = 'rockArch';
    g.position.set(p.x, 0, p.z);
    g.rotation.y = Math.atan2(p.z - edge.z, edge.x - p.x);
    const foot = ROAD_HALF + 5.9;
    const roof = new THREE.Group();
    roof.name = 'rockArchRoof';
    g.add(roof);
    const roofMaterials: THREE.MeshBasicMaterial[] = [];
    const slab = (parent: THREE.Group, points: [number, number][], depth: number, face: number, sides: number) => {
      const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth, bevelSegments: 1, bevelThickness: 0.24, bevelSize: 0.24, steps: 1,
      });
      geo.translate(0, 0, -depth / 2);
      const materials = [basic(face), basic(sides)];
      if (parent === roof) {
        for (let i = 0; i < materials.length; i++) materials[i] = materials[i].clone();
        roofMaterials.push(...materials);
      }
      parent.add(new THREE.Mesh(geo, materials));
    };
    slab(g, [
      [-foot - 2.3, 0], [-foot - 1.64, 3.95], [-foot + 1.8, 3.35], [-foot + 1.7, 0],
    ], 3.6, 0xad5b40, 0xc37b54);
    slab(g, [
      [foot - 1.8, 0], [foot - 1.8, 3.45], [foot + 1.53, 3.75], [foot + 2, 0],
    ], 3.6, 0xad5b40, 0xc37b54);
    slab(roof, [
      [-foot - 1.7, 3.7], [-foot - 0.6, 6.2], [-6.4, 7.9],
      [-2.2, 8.3], [1.8, 7.8], [5.9, 8.1], [foot + 0.5, 6.7],
      [foot + 1.6, 3.5], [foot - 1.5, 3.2],
      [5.6, 5.5], [2.6, 6.1], [-2.9, 5.9], [-5.8, 5.2],
      [-foot + 1.5, 3.1],
    ], 3.6, 0xad5b40, 0xc37b54);
    slab(roof, [
      [-foot - 0.15, 6.3], [-6.5, 8], [-2.25, 8.35], [1.8, 7.9],
      [5.95, 8.15], [foot + 0.3, 6.85], [6.1, 7.2], [1.75, 7.05], [-3.1, 7.4],
    ], 3.8, 0xc98158, 0xd79566);
    updateArch = (racer) => {
      const distance = racer ? Math.hypot(racer.x - p.x, racer.z - p.z) : Infinity;
      const opacity = 0.12 + 0.88 * THREE.MathUtils.smoothstep(distance, 12, 20);
      for (const material of roofMaterials) {
        material.opacity = opacity;
        const translucent = opacity < 1;
        if (material.transparent === translucent) continue;
        material.transparent = translucent;
        material.depthWrite = !translucent;
        material.needsUpdate = true;
      }
    };
    for (const side of [-1, 1]) {
      const base = edgeAt(track, i, side * foot);
      colliders.push({ ...base, r: 2.2 });
      shadows.push({ ...base, rot: g.rotation.y, scale: 1.8 });
      addBox(g, 4.2, 0.75, 4.4, 0xa2583c, side * foot, 0.375, 0);
    }
    group.add(g);
  }

  if (map.ferris) {
    const f = map.ferris;
    const g = new THREE.Group();
    g.position.set(f.x, 0, f.z);
    g.rotation.y = f.rot;
    g.scale.setScalar(f.scale);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(5, 0.18, 4, 30), basic(0xf2eee1));
    rim.position.y = 7.2;
    g.add(rim);
    const rim2 = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.09, 4, 30), basic(0xe0513f));
    rim2.position.y = 7.2;
    g.add(rim2);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 12), basic(0x2b2d33));
    hub.rotation.x = Math.PI / 2;
    hub.position.y = 7.2;
    g.add(hub);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const sp = addBox(g, 0.10, 5, 0.10, 0xd8d8d8,
        Math.cos(a) * 2.5, 7.2 + Math.sin(a) * 2.5, 0);
      sp.rotation.z = a - Math.PI / 2;
      addBox(g, 0.62, 0.62, 0.62, [0xe0513f, 0xf2eee1, 0x2b6d7a][i % 3],
        Math.cos(a) * 5, 7.2 + Math.sin(a) * 5, 0);
    }
    for (const sx of [-3.6, 3.6]) {
      const leg = addBox(g, 0.34, 8.2, 0.34, 0xf2eee1, sx * 0.5, 3.6, 0);
      leg.rotation.z = sx > 0 ? -0.38 : 0.38;
    }
    addBox(g, 8.0, 0.3, 2.0, 0x2b2d33, 0, 0.15, 0);
    group.add(g);
    colliders.push({ x: f.x, z: f.z, r: 4.0 });
  }

  if (bridge) {
    const g = new THREE.Group();
    g.position.set(bridge.cx, 0, bridge.cz);
    g.rotation.y = Math.atan2(bridge.dirx, bridge.dirz);
    const W = bridge.halfW * 2;
    const H = bridge.height;
    const rp = bridge.ramp;
    const segs = 18;

    const deckMat = new THREE.MeshBasicMaterial({ color: 0x6b4a3a, toneMapped: false });
    const verts: number[] = [];
    for (let i = 0; i < segs; i++) {
      const za = -rp + (2 * rp * i) / segs;
      const zb = -rp + (2 * rp * (i + 1)) / segs;
      const ya = bridgeHeight(za), yb = bridgeHeight(zb);
      verts.push(-W / 2, ya, za, W / 2, yb, zb, W / 2, ya, za);
      verts.push(-W / 2, ya, za, -W / 2, yb, zb, W / 2, yb, zb);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, deckMat));

    for (let i = 1; i < segs; i++) {
      const z = -rp + (2 * rp * i) / segs;
      addBox(g, W - 0.34, 0.020, 0.10, 0x4a3228, 0, bridgeHeight(z) + 0.025, z);
    }
    const beam = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, t: number, color: number) => {
      const a = new THREE.Vector3(ax, ay, az), b = new THREE.Vector3(bx, by, bz);
      const d = b.clone().sub(a);
      const o = addBox(g, t, d.length(), t, color, 0, 0, 0);
      o.position.copy(a).addScaledVector(d, 0.5);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    };

    for (const sx of [-W / 2 + 0.12, W / 2 - 0.12]) {
      for (let i = 0; i < segs; i++) {
        const za = -rp + (2 * rp * i) / segs;
        const zb = -rp + (2 * rp * (i + 1)) / segs;
        const ya = bridgeHeight(za), yb = bridgeHeight(zb);
        beam(sx, ya + 0.04, za, sx, yb + 0.04, zb, 0.22, 0xf2eee1);
        beam(sx, ya + 0.55, za, sx, yb + 0.55, zb, 0.085, 0xb5523f);
        beam(sx, ya + 1.02, za, sx, yb + 1.02, zb, 0.075, 0xb5523f);
      }
      for (let i = 0; i <= segs; i++) {
        const z = -rp + (2 * rp * i) / segs;
        const y = bridgeHeight(z);
        addBox(g, 0.13, 0.95, 0.13, 0xb5523f, sx, y + 0.50, z);
        if (i % 4 === 0) {
          addBox(g, 0.30, 0.34, 0.30, 0xffe1a0, sx, y + 1.20, z);
          addBox(g, 0.46, 0.10, 0.46, 0x2b2d33, sx, y + 1.42, z);
        }
      }
    }

    const stone = 0xa8adb3;
    for (const sx of [-W / 2 + 0.30, W / 2 - 0.30]) {
      for (const z of [-7.2, 7.2]) {
        const h = bridgeHeight(z);
        addBox(g, 0.58, h, 0.58, stone, sx, h / 2, z);
        const wx = bridge.cx + sx * bridge.dirz + z * bridge.dirx;
        const wz = bridge.cz - sx * bridge.dirx + z * bridge.dirz;
        colliders.push({ x: wx, z: wz, r: 0.5 });
      }
    }
    addBox(g, W - 0.7, 0.28, 0.55, stone, 0, H - 0.34, 0);
    for (const sx of [-W / 2 + 0.35, W / 2 - 0.35]) {
      for (let z = -10; z <= 10; z += 2.5) {
        const wx = bridge.cx + sx * bridge.dirz + z * bridge.dirx;
        const wz = bridge.cz - sx * bridge.dirx + z * bridge.dirz;
        bridgeColliders.push({ x: wx, z: wz, r: 0.35 });
      }
    }

    for (const sx of [-W / 2 - 0.02, W / 2 + 0.02]) {
      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 0.95),
        new THREE.MeshBasicMaterial({ map: jpBoardTexture('桜橋', '#c8463c'), toneMapped: false }),
      );
      plaque.position.set(sx, H + 0.72, 0);
      plaque.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      g.add(plaque);
    }
    group.add(g);
  }

  if (map.pagoda) {
    const pd = map.pagoda;
    const g = new THREE.Group();
    g.position.set(pd.x, 0, pd.z);
    g.rotation.y = pd.rot;
    g.scale.setScalar(pd.scale);
    const red = 0xc8463c, roof = 0x8f2f2f, cream = 0xe8dcc2, stone = 0x9aa0a6, gold = 0xd9b45a;
    addBox(g, 9.2, 0.6, 9.2, stone, 0, 0.3, 0);
    addBox(g, 4.8, 3.0, 4.8, cream, 0, 2.1, 0);
    for (const px of [-2.1, 2.1]) for (const pz of [-2.1, 2.1]) {
      addBox(g, 0.34, 3.2, 0.34, red, px, 2.1, pz);
    }
    addBox(g, 7.6, 0.45, 7.6, roof, 0, 3.85, 0);
    addBox(g, 7.9, 0.10, 7.9, cream, 0, 4.05, 0);
    addBox(g, 3.6, 2.6, 3.6, cream, 0, 5.35, 0);
    for (const px of [-1.5, 1.5]) for (const pz of [-1.5, 1.5]) {
      addBox(g, 0.28, 2.8, 0.28, red, px, 5.35, pz);
    }
    addBox(g, 6.4, 0.42, 6.4, roof, 0, 6.85, 0);
    addBox(g, 6.7, 0.10, 6.7, cream, 0, 7.04, 0);
    addBox(g, 2.6, 2.2, 2.6, cream, 0, 8.15, 0);
    for (const px of [-1.0, 1.0]) for (const pz of [-1.0, 1.0]) {
      addBox(g, 0.24, 2.4, 0.24, red, px, 8.15, pz);
    }
    addBox(g, 5.2, 0.38, 5.2, roof, 0, 9.45, 0);
    addBox(g, 5.5, 0.10, 5.5, cream, 0, 9.62, 0);
    addBox(g, 0.22, 1.7, 0.22, gold, 0, 10.4, 0);
    group.add(g);
    colliders.push({ x: pd.x, z: pd.z, r: 5.2 });
  }

  if (map.pondBridge && map.lake) {
    const g = new THREE.Group();
    g.position.set(map.lake.x, 0, map.lake.z);
    const red = 0xc8463c, deck = 0xd9b45a;
    for (let i = -2; i <= 2; i++) {
      const h = 1.2 + (1 - Math.abs(i) / 2) * 0.9;
      addBox(g, 3.4, 0.18, 2.4, deck, i * 3.1, h, 0);
      for (const zs of [-1.25, 1.25]) addBox(g, 0.14, 0.9, 0.14, red, i * 3.1, h + 0.6, zs);
    }
    for (const zs of [-1.25, 1.25]) {
      addBox(g, 15.6, 0.12, 0.12, red, 0, 2.65, zs);
      addBox(g, 15.6, 0.10, 0.10, red, 0, 2.15, zs);
    }
    group.add(g);
  }

  if (map.fuji) {
    const f = map.fuji;
    const g = new THREE.Group();
    g.position.set(f.x, 0, f.z);
    g.scale.setScalar(f.scale);
    const base = new THREE.Mesh(new THREE.ConeGeometry(24, 32, 6), basic(0x6f8296));
    base.position.y = 16;
    g.add(base);
    const snow = new THREE.Mesh(new THREE.ConeGeometry(8.5, 11, 6), basic(0xf2f6f8));
    snow.position.y = 26.5;
    g.add(snow);
    group.add(g);
  }

  const sakuraCanopy = map.id === 'sakura' ? createSakuraCanopy(group, track, ROAD_HALF) : undefined;
  if (map.torii) {
    const t = map.torii;
    const g = new THREE.Group();
    g.position.set(t.x, 0, t.z);
    g.rotation.y = t.rot;
    const postOffset = ROAD_HALF + 2.7;
    g.scale.set(postOffset / 2.2, t.scale, t.scale);
    const red = 0xc8463c, ink = 0x1d1f24;
    const upperTorii = sakuraCanopy?.gateBox ?? addBox;
    for (const x of [-2.2, 2.2]) {
      addBox(g, 0.55, 0.65, 0.55, red, x, 0.325, 0);
      upperTorii(g, 0.55, 5.35, 0.55, red, x, 3.325, 0);
    }
    upperTorii(g, 6.3, 0.50, 0.70, red, 0, 6.1, 0);
    upperTorii(g, 5.4, 0.36, 0.62, red, 0, 4.9, 0);
    upperTorii(g, 6.9, 0.14, 0.82, ink, 0, 6.42, 0);
    addBox(g, 0.8, 0.25, 0.8, ink, -2.2, 0.12, 0);
    addBox(g, 0.8, 0.25, 0.8, ink, 2.2, 0.12, 0);
    group.add(g);
    for (const side of [-1, 1]) {
      colliders.push({
        x: t.x + side * postOffset * Math.cos(t.rot),
        z: t.z - side * postOffset * Math.sin(t.rot),
        r: 0.7,
      });
    }
  }

  let liftChairs: ReturnType<typeof createLiftChairs> | undefined;
  let chimney: THREE.Points | undefined;
  if (map.snowGear) {
    const white = 0xf4f8fb, blue = 0x4f8fb5, red = 0xc8463c, ink = 0x22262c, steel = 0x9aa7b0;
    const timber = 0x684536, beam = 0x9b6b4d;

    /* The lift climbs out of the south bowl toward the map edge: four pylons,
       each taller than the last, with the cable rising over them. A lift that
       stands in a field reads as scaffolding; a lift that climbs reads as a
       mountain. */
    const lift = new THREE.Group();
    const LX = 42;
    const baseZ = -25, ridgeZ = -76, baseY = 5.3, ridgeY = 10;
    for (const pz of [baseZ, -48, -62, ridgeZ]) {
      const h = THREE.MathUtils.lerp(baseY, ridgeY, (pz - baseZ) / (ridgeZ - baseZ)) - 0.3;
      addBox(lift, 0.55, h, 0.55, steel, LX, h / 2, pz);
      addBox(lift, 3.4, 0.24, 0.3, steel, LX, h + 0.3, pz);
      addBox(lift, 0.32, 0.34, 0.32, red, LX - 1.6, h + 0.1, pz);
      addBox(lift, 0.32, 0.34, 0.32, red, LX + 1.6, h + 0.1, pz);
    }
    // the haul cable, rising pylon to pylon
    const slope = (ax: number, ay: number, az: number, bx: number, by: number, bz: number,
      t: number, color: number) => {
      const a = new THREE.Vector3(ax, ay, az), b = new THREE.Vector3(bx, by, bz);
      const d = b.clone().sub(a);
      const o = addBox(lift, t, d.length(), t, color, 0, 0, 0);
      o.position.copy(a).addScaledVector(d, 0.5);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    };
    for (const cx of [LX - 1.5, LX + 1.5]) {
      slope(cx, baseY, baseZ, cx, ridgeY, ridgeZ, 0.12, ink);
    }
    liftChairs = createLiftChairs(UNIT_BOX, LX, baseZ, ridgeZ, baseY, ridgeY);
    const liftBase = new THREE.Group();
    liftBase.position.set(43, 0, -24);
    liftBase.rotation.y = -0.62;
    for (const x of [-1.35, 1.35]) addBox(liftBase, 0.18, 1.68, 0.18, timber, x, 0.84, 0);
    alpineSign(liftBase, 'GLACIER LIFT', 'CHAIR 02 / SUMMIT', 3.3, 0, 1.9, 0.12);
    lift.add(liftBase);
    group.add(lift);

    const shedIndex = nearestIndex(35, 34);
    const shedPoint = track[shedIndex];
    const shedNext = track[(shedIndex + 4) % track.length];
    const shedYaw = Math.atan2(shedNext.x - shedPoint.x, shedNext.z - shedPoint.z);
    const shed = new THREE.Group();
    const shedSide = ROAD_HALF + 2;
    shed.position.set(shedPoint.x, terrainHeight(shedPoint.x, shedPoint.z), shedPoint.z);
    shed.rotation.y = shedYaw;
    for (const x of [-shedSide, shedSide]) {
      for (const z of [-2.3, 2.3]) {
        addBox(shed, 0.48, 4.45, 0.48, timber, x, 2.225, z);
        colliders.push({
          x: shedPoint.x + x * Math.cos(shedYaw) + z * Math.sin(shedYaw),
          z: shedPoint.z - x * Math.sin(shedYaw) + z * Math.cos(shedYaw),
          r: 0.42,
        });
      }
      addBox(shed, 0.30, 0.35, 5.6, beam, x, 3.75, 0);
    }
    for (const z of [-2.3, 2.3]) addBox(shed, shedSide * 2 + 0.7, 0.36, 0.55, timber, 0, 4.1, z);
    alpineSign(shed, 'WHITEOUT SHED', 'AVALANCHE COVER / 04', 4.4, 0, 4.12, -2.61, 0x99432b).rotation.y = Math.PI;
    alpineSign(shed, 'FROSTBITE PASS', 'KEEP TO THE BLUE POLES', 4.4, 0, 4.12, 2.61);
    for (const end of [-1, 1]) {
      for (const x of [-5.25, -3.75, -2.25, 2.25, 3.75, 5.25]) {
        const h = 0.12 + Math.abs(x) * 0.035;
        addBox(shed, 0.10, h, 0.12, 0xaad8ea, x, 4.0 - h / 2, end * 2.55);
      }
      for (const x of [-5.72, 5.72]) {
        addBox(shed, 0.30, 0.40, 0.28, ink, x, 3.67, end * 2.3);
        addBox(shed, 0.26, 0.23, 0.30, 0xffca78, x, 3.65, end * 2.3);
      }
    }
    for (const side of [-1, 1]) {
      addBox(shed, 6.9, 0.32, 5.9, timber, side * 3.3, 5.07, 0).rotation.z = -side * 0.24;
      addBox(shed, 6.9, 0.18, 5.9, white, side * 3.3, 5.33, 0).rotation.z = -side * 0.24;
      for (const x of [1.65, 1.94, 4.66, 4.95]) {
        const y = 5.43 - (x - 3.3) * Math.tan(0.24);
        addBox(shed, 0.2, 0.025, 5.9, x === 1.65 || x === 4.95 ? red : blue,
          side * x, y, 0).rotation.z = -side * 0.24;
      }
      for (const z of [-1.6, 0, 1.6]) {
        for (const s of [-1, 1]) {
          const o = addBox(shed, 0.94, 0.05, 0.25, red, side * (3.3 + s * 0.32), 5.47 - s * 0.078, z + 0.2);
          o.rotation.set(0, s * side * 0.61, -side * 0.24, 'ZYX');
        }
      }
    }
    group.add(shed);

    const cannon = (x: number, z: number, rot: number) => {
      const g = new THREE.Group();
      g.position.set(x, terrainHeight(x, z), z);
      g.rotation.y = rot;
      addBox(g, 1.0, 0.28, 1.0, ink, 0, 0.14, 0);
      addBox(g, 0.55, 2.3, 0.55, white, 0, 1.3, 0);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.38, 2.0, 8), basic(blue));
      barrel.rotation.x = Math.PI / 2.7;
      barrel.position.set(0, 2.65, 0.65);
      g.add(barrel);
      addBox(g, 0.75, 0.75, 0.10, ink, 0, 2.9, 1.55);
      const pile = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.0, 7), basic(white));
      pile.position.set(0, 0.5, 2.0);
      g.add(pile);
      group.add(g);
      colliders.push({ x, z, r: 1.1 });
    };
    cannon(-55, 20, 0.6);
    cannon(61, -28, -0.7);
    cannon(20, -56, Math.PI);

    // Scan outward from the service area for a patch free enough to park the
    // snowcat, so rocks or trees never evict it.
    let catAt: [number, number] | null = null;
    for (let a = 0; a < 96 && !catAt; a++) {
      const ang = a * 0.61;
      const rad = 7 + (a % 6) * 3.5;
      const px = 34 + Math.cos(ang) * rad;
      const pz = 6 + Math.sin(ang) * rad;
      if (free(px, pz, 3)) catAt = [px, pz];
    }
    if (catAt) {
      const [cx, cz] = catAt;
      const g = new THREE.Group();
      g.position.set(cx, 0, cz);
      g.rotation.y = 0.4;
      addBox(g, 4.2, 1.2, 2.0, red, 0, 1.0, 0);
      addBox(g, 2.0, 1.2, 1.7, white, -0.7, 2.05, 0);
      addBox(g, 1.7, 0.7, 1.5, ink, -0.7, 2.15, -0.58);
      for (const sx of [-1.6, 1.6]) {
        addBox(g, 0.55, 1.2, 3.0, ink, sx, 0.62, 0);
        for (const z of [-0.9, 0, 0.9]) addBox(g, 0.62, 0.10, 0.16, steel, sx, 0.74, z);
      }
      const blade = addBox(g, 4.2, 1.5, 0.22, white, 0, 0.85, 2.15);
      blade.rotation.x = -0.18;
      addBox(g, 0.25, 2.2, 0.25, red, -1.1, 3.1, -0.65);
      addBox(g, 0.25, 2.2, 0.25, red, 1.1, 3.1, -0.65);
      group.add(g);
      colliders.push({ x: cx, z: cz, r: 3.2 });
    }

    {
      const chalet = new THREE.Group();
      chalet.position.set(32, 0, -4);
      chalet.rotation.y = -0.55;
      addBox(chalet, 5.8, 0.30, 4.4, steel, 0, 0.15, 0);
      addBox(chalet, 5.5, 2.55, 4.0, red, 0, 1.58, 0);
      for (const side of [-1, 1]) {
        addBox(chalet, 3.4, 0.29, 4.7, timber, side * 1.55, 3.47, 0).rotation.z = -side * 0.40;
        addBox(chalet, 3.4, 0.20, 4.7, white, side * 1.55, 3.72, 0).rotation.z = -side * 0.40;
        addBox(chalet, 1.2, 0.88, 0.12, beam, side * 1.65, 1.65, -2.03);
        addBox(chalet, 1.0, 0.69, 0.12, 0xffd18b, side * 1.65, 1.65, -2.11);
      }
      addBox(chalet, 1.0, 1.8, 0.12, timber, 0, 1.18, -2.02);
      addBox(chalet, 0.56, 1.36, 0.62, timber, 1.35, 4, 1.1);
      addBox(chalet, 0.75, 0.14, 0.77, 0x3c4e5e, 1.35, 4.7, 1.1);
      const rack = new THREE.Group();
      rack.position.set(2.55, 0, -1.6);
      rack.rotation.y = Math.PI / 2;
      drawSkiRack((...args) => addBox(rack, ...args));
      chalet.add(rack);
      for (const x of [-1.65, 1.65]) {
        addBox(chalet, 0.09, 0.74, 0.05, timber, x, 1.65, -2.18);
        addBox(chalet, 1.03, 0.09, 0.05, timber, x, 1.65, -2.18);
      }
      const lodgeSign = alpineSign(chalet, 'LAST CHAIR', 'LODGE / HOT CIDER', 2.8, 0, 2.45, -2.1);
      lodgeSign.rotation.y = Math.PI;
      group.add(chalet);
      const smokeGeo = new THREE.BufferGeometry();
      smokeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3));
      chimney = new THREE.Points(smokeGeo, new THREE.PointsMaterial({
        color: 0x95a9b9, size: 0.33, transparent: true, opacity: 0.61, depthWrite: false, toneMapped: false,
      }));
      chimney.position.set(1.35, 4.81, 1.1);
      chimney.frustumCulled = false;
      chalet.add(chimney);
      colliders.push({ x: 32, z: -4, r: 3.4 });
    }

    {
      const huts: [number, number, number][] = [[47, -42, 0.3], [52, -46, -0.4], [44, -46, 0.8]];
      for (const [x, z, rot] of huts) {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        g.rotation.y = rot;
        addBox(g, 2.2, 1.7, 2.2, white, 0, 0.85, 0);
        addBox(g, 2.5, 0.22, 2.5, blue, 0, 1.8, 0);
        addBox(g, 0.55, 1.0, 0.08, ink, 0, 0.8, 1.12);
        addBox(g, 0.22, 0.9, 0.22, ink, 0.6, 2.2, -0.4);
        addBox(g, 0.75, 0.48, 0.06, timber, -0.56, 1.15, 1.14);
        addBox(g, 0.56, 0.33, 0.06, 0xffca78, -0.56, 1.15, 1.19);
        addBox(g, 0.05, 0.33, 0.06, timber, -0.56, 1.15, 1.23);
        group.add(g);
        colliders.push({ x, z, r: 1.7 });
      }
    }

    if (map.lake) {
      /* The banked kerb on the lake straight: the one stretch where the flat
         painted kerb gives way to raised blue-and-white blocks in two
         climbing tiers, so the frozen lake behind them is announced by the
         road itself. Every block is baked into the shared instanced mesh. */
      const kerbWhite = 0xf2f6f8, kerbBlue = 0x3f6fb0;
      const from = nearestIndex(20, -12), to = nearestIndex(-14, -12);
      for (let i = from; i <= to; i += 4) {
        const p = track[i % track.length], q = track[(i + 4) % track.length];
        const dx = q.x - p.x, dz = q.z - p.z;
        const len = Math.hypot(dx, dz) || 1;
        const nx = dz / len, nz = -dx / len;
        const g = new THREE.Group();
        g.position.set(p.x, 0, p.z);
        g.rotation.y = Math.atan2(dx, dz);
        const col = (((i - from) / 4) | 0) % 2 === 0 ? kerbWhite : kerbBlue;
        // group-local x is the road normal; the lake is on the -x side here
        const d = Math.hypot(dx, dz) * 1.08;
        addBox(g, 0.50, 0.13, d, col, -(ROAD_HALF + 0.42), 0.065, 0);
        addBox(g, 0.60, 0.30, d, col, -(ROAD_HALF + 0.95), 0.15, 0);
        addBox(g, 0.62, 0.05, d, white, -(ROAD_HALF + 0.95), 0.325, 0);
        group.add(g);
        if (((i - from) / 4) % 2 === 0) {
          colliders.push({ x: p.x + nx * -(ROAD_HALF + 0.95), z: p.z + nz * -(ROAD_HALF + 0.95), r: 0.5 });
        }
      }

      /* The ice camp on the lake's north-west rim: two huts, a sled and a
         wood pile on the shore, and tip-ups standing over the two fishing
         holes painted in the ice. This is what makes the lake a destination
         instead of a blue patch. */
      const lake = map.lake;
      const iceAt = (u: number, v: number) => ({
        x: lake.x + u * Math.cos(0.35) - v * Math.sin(0.35),
        z: lake.z + u * Math.sin(0.35) + v * Math.cos(0.35),
      });
      const camp: [number, number, number][] = [[-17.5, -3.2, 0.5], [-19, 1, -0.2]];
      for (const [u, v, rot] of camp) {
        const { x, z } = iceAt(u, v);
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        g.rotation.y = rot;
        addBox(g, 2.2, 1.7, 2.2, white, 0, 0.85, 0);
        addBox(g, 2.5, 0.22, 2.5, blue, 0, 1.8, 0);
        addBox(g, 0.55, 1.0, 0.08, ink, 0, 0.8, 1.12);
        addBox(g, 0.22, 0.9, 0.22, ink, 0.6, 2.2, -0.4);
        addBox(g, 0.69, 0.48, 0.06, 0xffca78, -0.57, 1.13, 1.15);
        addBox(g, 0.08, 0.54, 0.06, timber, -0.57, 1.13, 1.19);
        group.add(g);
        colliders.push({ x, z, r: 1.7 });
      }
      // the sled, parked by the hut, runner-side to the lake
      {
        const g = new THREE.Group();
        const { x, z } = iceAt(-16.5, -5.8);
        g.position.set(x, 0, z);
        g.rotation.y = 0.9;
        addBox(g, 1.5, 0.10, 0.9, red, 0, 0.14, 0);
        addBox(g, 0.12, 0.12, 0.9, ink, -0.66, 0.07, 0);
        addBox(g, 0.12, 0.12, 0.9, ink, 0.66, 0.07, 0);
        addBox(g, 1.5, 0.28, 0.10, red, 0.66, 0.32, 0);
        group.add(g);
      }
      // the wood pile, snow-capped
      {
        const g = new THREE.Group();
        const { x, z } = iceAt(-20.5, -1.7);
        g.position.set(x, 0, z);
        g.rotation.y = 0.25;
        for (let k = 0; k < 3; k++) {
          addBox(g, 0.34, 0.34, 1.7, ink, (k - 1) * 0.36, 0.17, 0);
          addBox(g, 0.36, 0.10, 1.6, white, (k - 1) * 0.36, 0.39, 0);
        }
        group.add(g);
      }
      // tip-ups over the painted holes: a pole, a spool and a blue flag
      for (const [u, v] of frostbiteFishingHoles) {
        const { x, z } = iceAt(u, v);
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        g.rotation.y = x;
        addBox(g, 0.5, 0.1, 0.5, white, 0, 0.05, 0);
        addBox(g, 0.08, 1.7, 0.08, ink, 0, 0.85, 0);
        addBox(g, 0.74, 0.36, 0.05, 0x2368b3, 0.39, 1.53, 0);
        group.add(g);
        colliders.push({ x, z, r: 0.3 });
      }
      for (const [k, [u, v]] of frostbiteFishingHoles.entries()) {
        const hole = iceAt(u, v);
        const seat = iceAt(u + (k ? 1.47 : -1.47), v + 0.54);
        const fisher = new THREE.Group();
        fisher.position.set(seat.x, 0, seat.z);
        fisher.rotation.y = Math.atan2(hole.x - seat.x, hole.z - seat.z);
        drawFisher((...args) => addBox(fisher, ...args), k ? 0x268190 : 0xb8503e);
        addBox(fisher, 0.38, 0.35, 0.36, 0x547cb1, -0.61, 0.18, 0.02);
        addBox(fisher, 0.19, 0.30, 0.19, 0xd38540, 0.53, 0.15, -0.15);
        group.add(fisher);
      }
    }
  }

  let snowfall: { points: THREE.Points; pos: Float32Array; speed: Float32Array } | null = null;
  if (map.snow) {
    // 2400 flakes at 2 px: the fall reads as weather from the chase camera
    // without the whiteout that hides the road ahead
    const N = 2400;
    const pos = new Float32Array(N * 3);
    const speed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * WORLD;
      pos[i * 3 + 1] = Math.random() * 32;
      pos[i * 3 + 2] = (Math.random() - 0.5) * WORLD;
      speed[i] = 0.018 + Math.random() * 0.025;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff, size: 2, sizeAttenuation: false,
      transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    group.add(points);
    snowfall = { points, pos, speed };
  }

  const tint = map.tint ? new THREE.Color(map.tint) : undefined;
  if (pineTex) group.add(instancedStack(pineTex, map.snow ? defs.snowpine : defs.pine, pines, tint));
  if (sakuraTex) group.add(instancedStack(sakuraTex, defs.sakura, sakuras, tint));
  if (palmTex) group.add(instancedStack(palmTex, defs.palm, palms, tint));
  const gardenRocks = character ? rocks.filter(({ x, z }, i) => i % 4 !== 0
    && nearbyRoad(x, z, ROAD_HALF + 23) && !nearbyRoad(x, z, ROAD_HALF + 6.4)) : [];
  if (!character) group.add(instancedStack(rockTex, defs.rock, rocks, tint));
  if (character && characterGeometry && characterMaterial && gardenRocks.length) {
    const garden = new THREE.Group();
    garden.name = 'Interlagos flowering groves';
    const beds = new Map<string, Placement[]>();
    for (const rock of rocks) {
      const key = `${Math.floor(rock.x / 23)}:${Math.floor(rock.z / 23)}`;
      const bed = beds.get(key) ?? [];
      bed.push(rock);
      beds.set(key, bed);
    }
    let tree = 0;
    for (const bed of beds.values()) {
      garden.add(buildInterlagosModel('Ipê and jacaranda', (put) => {
        for (const rock of bed) {
          const { x, z, scale } = rock;
          if (gardenRocks.includes(rock) && tree++ % 3 === 0) {
            blossom((w, h, d, color, dx, y, dz, tilt) => put(w, h, d, color, x + dx, y, z + dz, tilt), Math.floor(tree / 3) % 3, 0.8);
          } else {
            put(0.93 * scale, 0.43 * scale, 0.76 * scale, 0x8c806b, x, 0.18 * scale, z, 0, rock.rot);
            put(0.67 * scale, 0.22 * scale, 0.64 * scale, 0xaa9a7e, x + 0.05, 0.42 * scale, z, 0.15, rock.rot);
          }
        }
      }, characterGeometry, characterMaterial));
    }
    group.add(garden);
  }
  if (fenceTex) group.add(instancedStack(fenceTex, defs.snowFence, snowFences, tint));
  group.add(instancedStack(tyreTex, defs.tyres, tyres, tint));
  if (bldA) group.add(instancedStack(bldA, defs.bldA, buildings[0], tint));
  if (bldB) group.add(instancedStack(bldB, defs.bldB, buildings[1], tint));
  if (bldC) group.add(instancedStack(bldC, defs.bldC, buildings[2], tint));

  const si = startIndex(track, map);
  const start = trackStart(track, si);

  const addGantry = (x: number, z: number, heading: number, sector = false) => {
    const g = new THREE.Group();
    const ink = 0x2a2d33;
    const span = (ROAD_HALF + (map.id === 'interlagos' ? 2.1 : 1.6)) * 2;
    for (const side of [-1, 1]) {
      addBox(g, 0.28, 5.2, 0.28, ink, side * (span / 2 - 0.14), 2.6, 0);
      addBox(g, 0.7, 0.18, 0.7, ink, side * (span / 2 - 0.14), 0.09, 0);
    }
    addBox(g, span, 0.3, 0.36, ink, 0, 5.2, 0);

    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 48;
    const c2 = cv.getContext('2d')!;
    c2.fillStyle = '#f2eee1'; c2.fillRect(0, 0, 256, 48);
    for (let i = 0; i < 32; i++) {
      c2.fillStyle = i % 2 === 0 ? '#22252a' : '#f2eee1';
      c2.fillRect(i * 8, 0, 8, 10);
    }
    c2.fillStyle = '#22252a';
    c2.textAlign = 'center';
    if (map.id === 'sakura') {
      c2.font = `bold 19px ${jpSignFont}`;
      c2.fillText('桜サーキット', 128, 34);
    } else if (map.id === 'interlagos') {
      c2.fillStyle = '#0b8043'; c2.fillRect(0, 10, 256, 38);
      c2.fillStyle = '#ffce00'; c2.fillRect(0, 10, 256, 3); c2.fillRect(0, 45, 256, 3);
      c2.fillStyle = '#ffce00';
      c2.font = 'bold 21px monospace';
      c2.fillText(sector ? 'RETA OPOSTA' : 'INTERLAGOS', 128, 35);
    } else if (railPass) {
      c2.fillStyle = '#29283c'; c2.fillRect(0, 10, 256, 38);
      c2.fillStyle = '#ffd79b';
      c2.font = 'bold 19px monospace';
      c2.fillText('LAST TRAIN PASS', 128, 34);
    } else if (map.id === 'breaker') {
      c2.fillStyle = '#313b42'; c2.fillRect(0, 10, 256, 38);
      c2.fillStyle = '#edbb60';
      c2.font = 'bold 21px monospace';
      c2.fillText('BREAKER YARD', 128, 35);
    } else {
      c2.font = 'bold 16px monospace';
      c2.fillText('PIXEL DRIFT', 128, 34);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    const bannerGeo = new THREE.PlaneGeometry(span - 0.6, 0.95);
    for (const zside of [0.19, -0.19]) {
      const banner = new THREE.Mesh(bannerGeo, new THREE.MeshBasicMaterial({
        map: tex, side: railPass ? THREE.FrontSide : THREE.DoubleSide, toneMapped: false,
      }));
      banner.position.set(0, 4.6, zside);
      banner.rotation.y = zside > 0 ? 0 : Math.PI;
      // Named so main.ts can hide it behind the title.
      banner.name = 'gantryBanner';
      g.add(banner);
    }

    g.position.set(x, terrainHeight(x, z), z);
    g.rotation.y = heading;
    group.add(g);
  };
  addGantry(start.x, start.z, start.heading);
  if (map.id === 'interlagos') {
    const p = track[450], q = track[456];
    addGantry(p.x, p.z, Math.atan2(p.x - q.x, p.z - q.z), true);
  }

  /* The Senna S kerb: the corner the circuit is known by is the one place on
     the lap the flat painted edge gives way to raised blocks, alternating
     the flag's yellow and green in two climbing tiers on the outside, from
     the SENNA board at the run-up to the exit onto the lake straight — so
     the S is announced by the road itself and read at speed as colour. Every
     block is baked into the shared instanced mesh. */
  if (map.id === 'interlagos') {
    const kerbY = 0xf4c518, kerbG = 0x0e7f3c, kerbCream = 0xf2eee4;
    const n = track.length;
    const from = si + 50, to = si + 80;
    for (let i = from; i <= to; i += 3) {
      const p = track[((i % n) + n) % n], q = track[(((i + 3) % n) + n) % n];
      const dx = q.x - p.x, dz = q.z - p.z;
      const len = Math.hypot(dx, dz) || 1;
      const nx = dz / len, nz = -dx / len;
      const g = new THREE.Group();
      g.position.set(p.x, 0, p.z);
      g.rotation.y = Math.atan2(dx, dz);
      const col = (((i - from) / 3) | 0) % 2 === 0 ? kerbY : kerbG;
      // group-local +x is the road normal, and the outside of turn 1 is the
      // +x side through the whole run. The tiers stay clear of the armco
      // rail at +1.15: the kerb is the road's edge, the rail is the fence
      // behind it
      const d = Math.hypot(dx, dz) * 1.12;
      addBox(g, 0.44, 0.13, d, col, ROAD_HALF + 0.37, 0.065, 0);
      addBox(g, 0.54, 0.30, d, col, ROAD_HALF + 0.76, 0.15, 0);
      addBox(g, 0.56, 0.05, d, kerbCream, ROAD_HALF + 0.76, 0.325, 0);
      group.add(g);
      if (((i - from) / 3) % 2 === 0) {
        colliders.push({
          x: p.x + nx * (ROAD_HALF + 0.76), z: p.z + nz * (ROAD_HALF + 0.76), r: 0.5,
        });
      }
    }
  }

  const boards: (BoardFootprint & { base: number; top: number })[] = [];
  const propBounds = (def: StackDef, { x, z, scale }: Pick<Placement, 'x' | 'z' | 'scale'>) => {
    const base = terrainHeight(x, z);
    const r = def.worldW * scale * Math.hypot(1, def.sheetH / def.sheetW) / 2;
    return { x, z, r, base, top: base + (def.layers - 1) * def.lift };
  };
  const staticProps: [StackDef, Placement[]][] = [
    [map.snow ? defs.snowpine : defs.pine, pines], [defs.sakura, sakuras], [defs.palm, palms],
    [defs.rock, rocks], [defs.tyres, tyres], [defs.snowFence, snowFences],
    [defs.bldA, buildings[0]], [defs.bldB, buildings[1]], [defs.bldC, buildings[2]],
  ];
  const visualObstacles = staticProps.flatMap(([def, placements]) => placements.map((p) => propBounds(def, p)));
  if (!railPass) {
    const furniture = new THREE.Group();
    const postColor = 0x24262b;
    const n = track.length;
    const boardObstacles = [...taken, ...colliders, ...snowFences.map(({ x, z, scale }) =>
      ({ x, z, r: defs.snowFence.worldW * scale * 0.52 }))];

    const placeBoard = (x: number, z: number, rot: number, tex: THREE.Texture,
      w: number, h: number, bottom: number, backTex = tex): boolean => {
      // never on the water or on the beach it frames: a board on a shore reads
      // as a sign nailed to the lake
      if (inLake(x, z, 1.4)) return false;
      const canPlace = (px: number, pz: number) => {
        if (inLake(px, pz, 1.4)) return false;
        const base = terrainHeight(px, pz);
        const footprint = { x: px, z: pz, rot, w, base, top: base + bottom + h };
        if (visualObstacles.some((p) => boardCrowdsProp(footprint, p))) return false;
        if (track.some((p) => boardHitsProp(footprint, { ...p, r: ROAD_HALF + 0.55 }))) return false;
        return !boardObstacles.some((p) => boardHitsProp(footprint, p));
      };
      const clear = clearBoardPosition(x, z, rot, canPlace);
      if (!clear) return false;
      const g = new THREE.Group();
      for (const side of [-1, 1]) {
        addBox(g, 0.12, bottom + h * 0.5, 0.12, postColor,
          side * (w / 2 - 0.22), (bottom + h * 0.5) / 2, 0);
      }
      const geo = new THREE.PlaneGeometry(w, h);
      const face = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
      face.position.set(0, bottom + h / 2, 0.02);
      g.add(face);
      const back = new THREE.Mesh(geo, backTex === tex ? face.material
        : new THREE.MeshBasicMaterial({ map: backTex, toneMapped: false }));
      back.position.set(0, bottom + h / 2, -0.02);
      back.rotation.y = Math.PI;
      g.add(back);
      const base = terrainHeight(clear.x, clear.z);
      const top = base + bottom + h;
      g.position.set(clear.x, base, clear.z);
      g.rotation.y = rot;
      furniture.add(g);
      boards.push({ ...clear, rot, w, base, top });
      visualObstacles.push({ ...clear, r: Math.hypot(w / 2, 0.09), base, top });
      return true;
    };

    let ccx = 0, ccz = 0;
    for (const p of track) { ccx += p.x; ccz += p.z; }
    ccx /= n; ccz /= n;

    const sideAt = (p: P2, nx: number, nz: number) => {
      const a = Math.hypot(p.x + nx * 4 - ccx, p.z + nz * 4 - ccz);
      const b = Math.hypot(p.x - nx * 4 - ccx, p.z - nz * 4 - ccz);
      return a > b ? 1 : -1;
    };

    const brMap = map.id === 'interlagos';
    const alpineMap = map.id === 'alpine';
    const straightLabels = map.id === 'sakura'
      ? ['桜', '鈴鹿', '日本', '富士', '速度', '東京']
      : brMap
        ? ['INTERLAGOS', 'SENNA', 'BRASIL', 'SÃO PAULO', 'OLEO', 'PIXEL']
        : alpineMap
          ? ['LAST CHAIR', 'THIN ICE', 'SKI PATROL', 'WHITEOUT', 'BLUE RUN', 'GLACIER LIFT']
          : ['PIXEL', 'TURBO', 'DRIFT', '8-BIT', 'NITRO', 'OIL'];
    /* Frostbite's boards stay in its own accent family — ice blue and ink on
       cream — where the other maps speak in red and teal. */
    const accents = alpineMap
      ? ['#3f6fb0', '#22262c', '#7fb3d0']
      : ['#e0513f', '#2b6d7a', '#b5432f'];

    let bi = 0;
    const brSpots: number[] = [];
    for (let k = -140; k <= 140; k += 34) {
      if (Math.abs(k) < 22) continue;
      // on the Brazilian map the run out of the line is the Senna S, and that
      // stretch gets its own boards below
      if (brMap && k > 22) continue;
      const i = (((si + k) % n) + n) % n;
      const p = track[i], q = track[(i + 4) % n];
      const dx = q.x - p.x, dz = q.z - p.z;
      const len = Math.hypot(dx, dz) || 1;
      const nx = dz / len, nz = -dx / len;
      const side = sideAt(p, nx, nz);
      const off = ROAD_HALF + 2.0 + (bi % 2) * 0.3;
      const x = p.x + nx * side * off;
      const z = p.z + nz * side * off;
      const rot = Math.atan2(-dx, -dz) - side * 0.55;
      const tex = map.id === 'sakura'
        ? jpBoardTexture(straightLabels[bi % straightLabels.length], accents[bi % accents.length])
        : brMap
          ? brBoardTexture(straightLabels[bi % straightLabels.length], bi % 2 === 0)
          : boardTexture(straightLabels[bi % straightLabels.length], accents[bi % accents.length]);
      placeBoard(x, z, rot, tex, 3.9, 1.18, 1.05);
      bi++;
    }

    if (map.id === 'sakura') {
      const banners = ['桜', '鈴鹿'];
      banners.forEach((label, k) => {
        const i = (((si + (k === 0 ? -16 : 16)) % n) + n) % n;
        const p = track[i], q = track[(i + 4) % n];
        const dx = q.x - p.x, dz = q.z - p.z;
        const len = Math.hypot(dx, dz) || 1;
        const nx = dz / len, nz = -dx / len;
        const side = sideAt(p, nx, nz);
        const x = p.x + nx * side * (ROAD_HALF + 2.6);
        const z = p.z + nz * side * (ROAD_HALF + 2.6);
        const rot = Math.atan2(-dx, -dz) - side * 0.35;
        placeBoard(x, z, rot, jpBannerTexture(label, k === 0 ? '#c8463c' : '#22252a'), 1.5, 3.4, 1.1);
      });
    }

    /* Senna S. This is the corner the circuit is known by, so it gets the
       furniture: yellow and green boards down the outside of the first two
       turns and a standing banner on the inside apex, where the chase camera
       looks straight through the corner. Key corners round the rest of the lap
       take the same colours at a smaller size. */
    if (brMap) {
      const spot = (k: number, outward: boolean, label: string, yellow: boolean,
        w: number, h: number, banner = false) => {
        const i = (((si + k) % n) + n) % n;
        const p = track[i], q = track[(i + 4) % n];
        const dx = q.x - p.x, dz = q.z - p.z;
        const len = Math.hypot(dx, dz) || 1;
        const nx = dz / len, nz = -dx / len;
        // the side a board belongs on is the side of the corner it points at,
        // which on a run-up is the curvature a dozen samples further on
        const turn = curvature(track, (i + 12) % n) || curvature(track, i);
        const side = (turn > 0 ? 1 : -1) * (outward ? 1 : -1);
        const off = ROAD_HALF + 2.7;
        const x = p.x + nx * side * off;
        const z = p.z + nz * side * off;
        // nothing in the way: not tarmac, not water
        if (nearbyRoad(x, z, ROAD_HALF + 1.0)) return;
        if (inLake(x, z, 0.5)) return;
        const rot = Math.atan2(-dx, -dz) - side * 0.5;
        const tex = banner ? brBannerTexture(label, yellow) : brBoardTexture(label, yellow);
        if (placeBoard(x, z, rot, tex, w, h, banner ? 1.15 : 1.2)) brSpots.push(i);
      };
      spot(50, true, 'SENNA', true, 5.4, 1.7);          // run-up to turn 1
      spot(56, true, 'S DO SENNA', false, 4.2, 1.35);
      spot(64, false, 'SENNA', true, 1.6, 3.6, true);   // inside of turn 1
      spot(72, true, 'S DO SENNA', true, 4.6, 1.45);    // outside of turn 2
      spot(80, true, 'BRASIL', false, 4.2, 1.35);
      spot(90, true, 'PIXEL', true, 3.9, 1.18);
      spot(96, false, 'BRASIL', true, 1.6, 3.6, true);  // inside of turn 3
      spot(112, true, 'INTERLAGOS', false, 4.6, 1.45);  // out onto the back straight
      spot(258, true, 'SENNA', true, 4.4, 1.4);
      spot(348, true, 'SÃO PAULO', false, 4.4, 1.4);
      spot(398, true, 'OLEO', true, 3.9, 1.18);
      spot(-26, true, 'INTERLAGOS', true, 4.4, 1.4);    // the last corner
    }

    const curvAt = (i: number) => {
      const a = track[(i - 8 + n) % n], b = track[i], c = track[(i + 8) % n];
      const v1x = b.x - a.x, v1z = b.z - a.z, v2x = c.x - b.x, v2z = c.z - b.z;
      const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
      return (v1x * v2z - v1z * v2x) / (l1 * l2);
    };
    let lastBoard = -999;
    for (let i = 0; i < n; i++) {
      const c = Math.abs(curvAt(i));
      if (c < 0.14 || c < Math.abs(curvAt((i - 1 + n) % n)) || c < Math.abs(curvAt((i + 1) % n))) continue;
      if (i - lastBoard < 80) continue;
      // do not stack a chevron on top of a board that is already there
      if (brSpots.some((s) => Math.min(Math.abs(s - i), n - Math.abs(s - i)) < 22)) continue;
      const p = track[i], q = track[(i + 4) % n], r = track[(i - 4 + n) % n];
      const tx = q.x - r.x, tz = q.z - r.z;
      const len = Math.hypot(tx, tz) || 1;
      const nx = tz / len, nz = -tx / len;
      const side = curvAt(i) > 0 ? 1 : -1;
      const x = p.x + nx * side * (ROAD_HALF + 3.0);
      const z = p.z + nz * side * (ROAD_HALF + 3.0);
      if (nearbyRoad(x, z, ROAD_HALF + 1.2)) continue;
      const rot = Math.atan2(-tx, -tz) - side * 0.35;
      if (placeBoard(x, z, rot, arrowTexture(side), 2.1, 2.1, 1.0, arrowTexture(-side))) lastBoard = i;
    }
    group.add(furniture);
  }

  const markers: Placement[] = [];
  const markerDef = defs[markerSprite];
  const markerRadius = markerDef.worldW * 0.56;
  const markerColliderRadius = 0.28;
  const relocatedRoadClearance = ROAD_HALF + 0.7 + CAR_COLLISION_RADIUS + markerColliderRadius;
  for (let i = 0; !railPass && i < track.length; i += (map.props?.lampStride ?? 58)) {
    const p = track[i], q = track[(i + 6) % track.length];
    const dx = q.x - p.x, dz = q.z - p.z;
    const len = Math.hypot(dx, dz) || 1;
    const x = p.x + dz / len * (ROAD_HALF + 1.6);
    const z = p.z - dx / len * (ROAD_HALF + 1.6);
    if (nearbyRoad(x, z, ROAD_HALF + 0.7) || inLake(x, z, 1.2)) continue;
    const canPlace = (px: number, pz: number) => {
      const prop = propBounds(markerDef, { x: px, z: pz, scale: 1 });
      if (boards.some((board) => boardCrowdsProp(board, prop))) return false;
      if (px === x && pz === z) return true;
      if (nearbyRoad(px, pz, relocatedRoadClearance) || inLake(px, pz, 1.2)) return false;
      return !colliders.some((p) => (p.x - px) ** 2 + (p.z - pz) ** 2 < (p.r + markerRadius) ** 2);
    };
    const clear = clearTracksidePosition(x, z, dx / len, dz / len, canPlace, 8)
      ?? clearTracksidePosition(x, z, dz / len, -dx / len, canPlace, 8);
    if (!clear) continue;
    markers.push({ ...clear, rot: Math.atan2(dx, dz), scale: 1 });
    colliders.push({ ...clear, r: markerColliderRadius });
    shadows.push({ ...clear, rot: 0, scale: 0.6 });
  }
  group.add(instancedStack(markerTex, defs[markerSprite], markers, tint));

  let updateSakura: (() => void) | undefined;
  if (sakuraCanopy && map.lake) {
    const clear = (x: number, z: number, r: number) => (
      !nearbyRoad(x, z, ROAD_HALF + 1 + r)
      && !inLake(x, z, r)
      && !colliders.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + r)
    );
    updateSakura = dressSakuraCircuit(group, addBox, sakuraCanopy.box, clear, map.lake, track);
  }

  const life = sceneryExists(map.id) ? createSceneryLife(map.id, HALF) : undefined;
  let updateMesa: (() => void) | undefined;
  if (sceneryExists(map.id)) {
    const biome = map.id;
    const scenery = new THREE.Group();
    scenery.name = 'scenery';
    const dressing = new THREE.Group();
    dressing.name = 'scenery-dressing';
    const landmarks: { i: number; side: number; offset: number }[] = [];
    const place = (i: number, side: number, offset: number, scale: number, variant: number, accent = false) => {
      const dimensions = accent ? dressingSize : sceneryDimensions[biome];
      const r = dimensions.r * scale, h = dimensions.h * scale;
      const p = track[i], q = track[(i + 4) % track.length];
      const { x, z } = edgeAt(track, i, side * (ROAD_HALF + offset));
      const rPad = CAR_COLLISION_RADIUS + 1.5;
      if (!free(x, z, r, rPad) || inLake(x, z, r)) return false;
      if (visualObstacles.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + r)) return false;
      if (colliders.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + r + 0.5)) return false;
      if (markers.some((p) => Math.hypot(p.x - x, p.z - z) < markerRadius + r)) return false;
      const base = terrainHeight(x, z);
      const bounds = { x, z, r, base, top: base + h };
      if (boards.some((b) => boardCrowdsProp(b, bounds))) return false;
      const prop = new THREE.Group();
      prop.position.set(x, base, z);
      prop.rotation.y = Math.atan2(side * (q.z - p.z), -side * (q.x - p.x));
      prop.scale.setScalar(scale);
      (accent ? dressing : scenery).add(prop);
      const draw = accent ? drawDressing : drawScenery;
      draw(biome, (...args) => addBox(prop, ...args), variant);
      if (!accent) landmarks.push({ i, side, offset });
      colliders.push({ x, z, r });
      shadows.push({ x, z, rot: prop.rotation.y, scale: r });
      return true;
    };
    if (biome === 'mesa') updateMesa = dressMesa(group, addBox, bakeBoxes, ROAD_HALF, nearbyRoad, visualObstacles, colliders);
    for (const [k, fraction] of [0, 0.21, 0.42, 0.63, 0.84].entries()) {
      const target = cum[si] + lapLen * fraction + 5;
      const slots = [0, -3, 3, -6, 6, -9, 9, -12, 12];
      const trySlots = (offsets: number[], scale: number) => slots.some((along) => {
        const i = indexAt(target + along), side = k % 2 ? -1 : 1;
        return offsets.some((offset) => place(i, side, offset, scale, k) || place(i, -side, offset, scale, k));
      });
      if (k % 2 === 0 || !trySlots([10, 12, 15, 18], 1.45)) trySlots([7.5, 9.5, 11.5, 14], 1);
    }
    if (biome === 'coast') {
      for (const { i, side, offset } of landmarks) {
        for (const [variant, lead] of [[0, 5.5], [1, -5.5], [2, 0]]) {
          [lead, lead + 1.5, lead - 1.5].some((ahead) => {
            const spot = indexAt(cum[i] + ahead);
            return [offset - 4.5, offset, offset + 4.5].some((out) => place(spot, side, out, 1, variant, true));
          });
        }
      }
    }
    const count = Math.ceil(lapLen / 6);
    for (let k = 0; k < count; k++) {
      const target = cum[si] + lapLen * k / count;
      const side = k % 2 ? -1 : 1;
      for (const s of [side, -side]) {
        const variant = (k + (s === side ? 0 : 1) + Math.floor(k / 4)) % 3;
        const scale = (k % 3 === 1 ? 0.84 : 1);
        [0, 1.8, -1.8].some((delta) => {
          const i = indexAt(target + delta + (s === side ? 0 : 2.7));
          return [5.5, 7.4, 9.5].some((offset) => place(i, s, offset, scale, variant, true));
        });
      }
    }
    group.add(scenery, dressing);

    if (character && characterGeometry && characterMaterial) {
      const sites: { x: number; z: number; r: number }[] = [];
      const touches = (x: number, z: number, r: number, objects: typeof sites) =>
        objects.some((o) => Math.hypot(o.x - x, o.z - z) < r + o.r + 0.5);
      const sitesAt = (sample: number, side: number, gaps: number[]) => {
        const home = track[sample];
        return [0, -4, 4, -8, 8, -12, 12, -17, 17].flatMap((ahead) =>
          [side, -side].flatMap((s) => gaps.map((gap) => {
            const { x, z } = edgeAt(track, sample + ahead, s * (ROAD_HALF + gap));
            return [x, z, Math.atan2(home.x - x, home.z - z)] as const;
          })));
      };
      const fitting = (x: number, z: number, r: number) =>
        Math.abs(x) < HALF - 2 && Math.abs(z) < HALF - 2
        && !nearbyRoad(x, z, ROAD_HALF + 6 + r) && !inLake(x, z, r + 0.5)
        && !touches(x, z, r, colliders) && !touches(x, z, r, visualObstacles);
      const fitsFrontage = (x: number, z: number, r: number) => {
        if (Math.abs(x) >= HALF - 2 || Math.abs(z) >= HALF - 2
          || nearbyRoad(x, z, ROAD_HALF + 2.2 + r) || inLake(x, z, r + 0.5)
          || touches(x, z, r, colliders) || touches(x, z, r, visualObstacles)) return false;
        for (const apron of runoff) {
          let inside = false;
          for (let i = 0; i < apron.length; i++) {
            const a = apron[i], b = apron[(i + 1) % apron.length];
            const dx = b.x - a.x, dz = b.z - a.z;
            const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
            if (Math.hypot(x - a.x - t * dx, z - a.z - t * dz) <= r + 0.55) return false;
            if ((a.z > z) !== (b.z > z) && x < a.x + (z - a.z) * dx / dz) inside = !inside;
          }
          if (inside) return false;
        }
        return true;
      };
      const modelFits = (x: number, z: number, rot: number, draw: (typeof interlagosSetPieces)[number]['draw'],
        fits: typeof fitting) => {
        const c = Math.cos(rot), s = Math.sin(rot);
        let clear = true;
        draw((w, h, d, _color, bx, _by, bz, tilt = 0) => {
          const width = w * Math.abs(Math.cos(tilt)) + h * Math.abs(Math.sin(tilt));
          if (clear) clear = fits(x + c * bx + s * bz, z - s * bx + c * bz,
            Math.hypot(width, d) / 2);
        });
        return clear;
      };
      const placeModel = (name: string, radius: number, draw: (typeof interlagosSetPieces)[number]['draw'],
        candidates: readonly (readonly [number, number, number])[], fits = fitting) => {
        for (const [x, z, rot] of candidates) {
          if (touches(x, z, radius, sites)) continue;
          if (!modelFits(x, z, rot, draw, fits)) continue;
          const model = buildInterlagosModel(name, draw, characterGeometry, characterMaterial);
          model.position.set(x, terrainHeight(x, z), z);
          model.rotation.y = rot;
          sites.push({ x, z, r: radius });
          character.add(model);
          break;
        }
      }
      const place = ({ name, sample, side, radius, draw, origin }: (typeof interlagosSetPieces)[number]) => {
        const fallback = sitesAt(sample, side, [8, 10, 12, 14, 16, 19, 22]).flatMap(([x, z, rot]) =>
          name === 'Infield fan bus' ? [[x, z, rot], [x, z, rot + Math.PI / 2]] as const : [[x, z, rot]] as const);
        const candidates = origin
          ? [origin, ...[0, -3, 3, -6, 6].flatMap((dz) => [2, 4, 6, 8].map((dx) => [origin[0] + dx, origin[1] + dz, origin[2]] as const))]
            .concat(fallback)
          : fallback;
        placeModel(name, radius, draw, candidates);
      };
      const frontage = (x: number, z: number) => {
        const home = track[nearestIndex(x, z)];
        return [[x, z, Math.atan2(home.x - x, home.z - z)]] as const;
      };
      const terraces = [[87.09, 46.15], [85.65, 52.94], [80.37, 61.40], [49.59, 64.65]];
      for (const [x, z] of terraces) placeModel('Senna terrace', 1.55, terrace, frontage(x, z), fitsFrontage);
      const streetHouses = [[0.40, 82.41], [4.01, 85.32], [4.48, 88.89], [19.73, 68.93],
        [20.86, 77.34], [24.36, 82.94], [13.98, 94.61], [32, 84.74], [36.28, 92.66],
        [38.17, 97.72], [36.84, 107.78], [25.51, 120], [18.33, 118.53], [11.98, 104.42],
        [22.33, 122.33], [7.30, 101.41], [2.21, 103.09], [17.02, 102.75]];
      for (const [i, [x, z]] of streetHouses.entries())
        placeModel('Junção street house', 1.35, juncaoHouse(i), frontage(x, z), fitsFrontage);
      interlagosSetPieces.forEach(place);
      const retaining = buildInterlagosModel('Junção retaining wall', (box) => {
        const wall = [[35, 96], [38, 100], [40, 104], [39, 109], [35, 114], [31, 117], [27, 119]];
        for (let i = 1; i < wall.length; i++) {
          const [ax, az] = wall[i - 1], [bx, bz] = wall[i];
          const length = Math.hypot(bx - ax, bz - az);
          const yaw = Math.atan2(az - bz, bx - ax);
          for (let j = 0; j < Math.ceil(length / 1.25); j++) {
            const step = length / Math.ceil(length / 1.25);
            const t = (j + 0.5) * step / length;
            const x = ax + (bx - ax) * t, z = az + (bz - az) * t;
            if (!fitting(x, z, step / 2 + 0.17)) continue;
            box(step, 0.73, 0.36, j % 2 ? 0xb08669 : 0xa77b60, x, 0.365, z, 0, yaw);
            box(step, 0.11, 0.45, 0xe1bd99, x, 0.785, z, 0, yaw);
            if (j === 0) {
              box(0.15, 2.9, 0.15, 0x655843, x, 1.45, z);
              box(0.68, 0.1, 0.1, 0x655843, x, 2.78, z);
            }
          }
        }
        const stepside = [[37.5, 95.5, -1.08], [38.5, 99, -1.22], [41.7, 103.7, -0.88],
          [41.3, 108.4, -0.67], [37, 114.6, -0.42], [33.7, 118.1, -0.22], [27.5, 121.4, 0.15]];
        for (const [i, [x, z, yaw]] of stepside.entries()) {
          if (!fitting(x, z, 1.55)) continue;
          sites.push({ x, z, r: 1.55 });
          const h = 1.3 + (i % 3) * 0.39;
          const plaster = [0xe4a073, 0x88b3a9, 0xc092ae, 0xe6c078][i % 4];
          box(2.02, 0.54, 1.63, 0xb89573, x, 0.27, z, 0, yaw);
          box(1.75, h, 1.4, plaster, x, 0.54 + h / 2, z, 0, yaw);
          box(1.97, 0.27, 1.57, 0xa84832, x, 0.65 + h, z, 0, yaw);
          const faceX = x + Math.sin(yaw) * 0.71, faceZ = z + Math.cos(yaw) * 0.71;
          box(0.46, 0.82, 0.12, 0x415a55, faceX, 1.01, faceZ, 0, yaw);
          box(0.82, 0.24, 0.12, 0xffd4a8, faceX, 0.32 + h, faceZ, 0, yaw);
          for (let j = 0; j < 3; j++) {
            const d = 0.89 + j * 0.19;
            box(0.69, 0.44 - j * 0.13, 0.21, 0xc4a47f,
              x + Math.sin(yaw) * d, 0.22 - j * 0.065, z + Math.cos(yaw) * d, 0, yaw);
          }
        }
      }, characterGeometry, characterMaterial);
      character.add(retaining);
      for (const [variant, [label, sample, color]] of corners.entries()) {
        const hero = label === 'S do Senna';
        const home = track[sample];
        const [lo, hi] = cornerRange(variant);
        const candidates = [sample, ...Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
          .sort((a, b) => Math.abs(a - sample) - Math.abs(b - sample))];
        const slots = candidates.flatMap((i) => [hero ? 1 : -1, hero ? -1 : 1].flatMap((side) =>
          [7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 20].map((gap) => edgeAt(track, i, side * (ROAD_HALF + gap)))));
        const boards = (hero ? [7.2] : [4.6, 3.25, 2.4]).flatMap((width) =>
          slots.map((slot) => [width, slot] as const));
        for (const [w, { x, z }] of boards) {
          const radius = Math.hypot(w + 0.18, hero ? 2.62 : 1.53) / 2;
          const i = nearestIndex(x, z);
          if (i < lo || i > hi || !fitting(x, z, radius) || touches(x, z, radius, sites)) continue;
          const sign = cornerBoard(label, color, hero, variant, w);
          const plinth = buildInterlagosModel(label, (box) => {
            box(w + 0.18, 0.27, hero ? 2.62 : 1.53, 0xa18d70, 0, 0.14, 0);
            for (const dx of [-w * 0.44, w * 0.44])
              box(0.12, hero ? 1.82 : 1.19, 0.16, color, dx, hero ? 0.94 : 0.61, -0.27);
          }, characterGeometry, characterMaterial);
          plinth.position.set(x, 0, z);
          plinth.rotation.y = Math.atan2(home.x - x, home.z - z);
          plinth.add(sign);
          sites.push({ x, z, r: radius });
          character.add(plinth);
          break;
        }
      }
      interlagosCornerDressing.forEach(place);
      for (const [variant, markers] of chaseMarkerSites.entries())
        for (const [x, z, style] of markers)
          placeModel(style === 0 ? 'Senna terrace' : 'Interlagos chase marker',
            chaseMarkerRadius[style], chaseMarker(style, variant), frontage(x, z), fitsFrontage);
      for (const [x, z, angle] of [[-15.2, -35.5, 0.21], [-20.5, -37.7, -0.51], [-25.4, -37.1, -0.82]]) {
        const boat = buildInterlagosModel('Represa fishing boat', interlagosBoat, characterGeometry, characterMaterial);
        boat.position.set(x, 0, z);
        boat.rotation.y = angle;
        character.add(boat);
      }
      const city = buildInterlagosModel('São Paulo skyline', skyline, characterGeometry, characterMaterial);
      city.position.set(110, -0.4, 0);
      city.rotation.y = -Math.PI / 2;
      group.add(city);
    }
  }

  if (map.snowGear) {
    const rescue = new THREE.Group();
    const x = -23.5, z = 18.8;
    const nearest = track[nearestIndex(x, z)];
    const base = terrainHeight(x, z);
    const footprint = { x, z, r: 1.45, base, top: base + 2.6 };
    if (!nearbyRoad(x, z, ROAD_HALF + CAR_COLLISION_RADIUS + footprint.r)
      && !colliders.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + footprint.r)
      && !boards.some((b) => boardCrowdsProp(b, footprint))) {
      rescue.position.set(x, base, z);
      rescue.rotation.y = Math.atan2(nearest.x - x, nearest.z - z);
      const sled = new THREE.Group();
      sled.position.set(0, 0, 0.10);
      sled.rotation.y = -0.4;
      drawRescueSled((...args) => addBox(sled, ...args));
      rescue.add(sled);
      for (const p of [-1, 1]) addBox(rescue, 0.10, 2.4, 0.10, 0x684536, p, 1.2, -0.95);
      alpineSign(rescue, 'PATROL 04', 'SLED / KEEP CLEAR', 2.5, 0, 2.35, -0.88, 0x99432b);
      rescue.name = 'frostbite-patrol';
      group.add(rescue);
    }

    const icefall = new THREE.Group();
    const cliffX = 59, cliffZ = 27;
    const cliff = { x: cliffX, z: cliffZ, r: 2.05, base: 0, top: 3.9 };
    if (!nearbyRoad(cliffX, cliffZ, ROAD_HALF + CAR_COLLISION_RADIUS + cliff.r)
      && !colliders.some((c) => Math.hypot(cliffX - c.x, cliffZ - c.z) < c.r + cliff.r)
      && !boards.some((b) => boardCrowdsProp(b, cliff))) {
      const p = track[nearestIndex(cliffX, cliffZ)];
      icefall.name = 'frostbite-icefall';
      icefall.position.set(cliffX, 0, cliffZ);
      icefall.rotation.y = Math.atan2(p.x - cliffX, p.z - cliffZ);
      for (const [i, h] of [1.35, 2.45, 3.65, 3.15, 2.2, 1.25].entries()) {
        const x = (i - 2.5) * 0.55;
        const z = 0.17 * Math.cos(x * 2);
        addBox(icefall, 0.73, h, 1.04, i % 2 ? 0x4e647b : 0x687e91, x, h / 2, z);
        addBox(icefall, 0.76, 0.12, 1.12, 0xf4f8fb, x, h + 0.02, z);
        const drop = h * (i % 2 ? 0.81 : 0.68);
        addBox(icefall, 0.40, drop, 0.24, 0x6fb6d3, x, h - drop / 2, z + 0.53);
        addBox(icefall, 0.085, drop * 0.77, 0.04, 0xb8e4f2, x - 0.12, h - drop * 0.43, z + 0.67);
        addBox(icefall, 0.24, 0.28, 0.42, 0x86c9df, x, 0.14, z + 0.9);
      }
      group.add(icefall);
    }
  }
  group.add(shadowPatch(shadowTex, shadows, 2.6));

  if (map.snowGear || railPass) {
    const matrix = new THREE.Matrix4();
    group.traverse((o) => {
      if (!(o instanceof THREE.InstancedMesh)) return;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, matrix);
        matrix.elements[13] += terrainHeight(matrix.elements[12], matrix.elements[14]);
        o.setMatrixAt(i, matrix);
      }
      o.instanceMatrix.needsUpdate = true;
    });
  }

  const frostbite = map.snowGear ? drawFrostbiteSectors(track, ROAD_HALF, terrainHeight, addBox, UNIT_BOX) : undefined;
  if (frostbite) group.add(frostbite.group);

  // Everything above drew boxes one mesh at a time. Collapse them now: one
  // instanced mesh per colour for the whole furniture layer of the map.
  bakeBoxes(group);
  const railway = railPass ? buildLastTrainScenery(groundTex, GX, track) : undefined;
  if (railway) group.add(railway.group);
  frostbite?.update(performance.now() / 1000);
  sakuraCanopy?.finish();
  if (life) group.add(life.group);
  if (liftChairs) {
    group.add(liftChairs.group);
    liftChairs.update(performance.now() / 1000);
  }

  const sharedSheets = new Set([pineTex, sakuraTex, palmTex, rockTex, markerTex, tyreTex, bldA, bldB, bldC, shadowTex, fenceTex]);
  const world: World = {
    group, colliders, roadAt, kerbAt, start, addSkid, clearSkid,
    dispose() {
      group.removeFromParent();
      const resources = new Set<THREE.BufferGeometry | THREE.Material | THREE.Texture>();
      group.traverse((object) => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Points)) return;
        if (object instanceof THREE.InstancedMesh) object.dispose();
        if (object.geometry !== UNIT_BOX && object.geometry !== SLICE_GEO && object.geometry !== RAIL_BOX) resources.add(object.geometry);
        const materials: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) {
          resources.add(material);
          const tex = (material as THREE.MeshBasicMaterial).map;
          if (tex && !sharedSheets.has(tex)) resources.add(tex);
        }
      });
      for (const resource of resources) resource.dispose();
      group.clear();
    },
    obstacleContact: breaker?.bowContact,
    roadHalf: ROAD_HALF,
    half: HALF,
    sky: map.sky ?? '#4e7a45',
    minimapPath: track.filter((_, i) => i % 2 === 0),
    track,
    groundAt,
    deckSurfaceAt: railPass ? passDeckHeight : undefined,
    trainSound: railway?.sound,
    bridgeColliders: railway?.colliders ?? (bridge ? bridgeColliders : undefined),
    update(racer, lapSeconds) {
      if (lapSeconds !== undefined) railway?.update(lapSeconds, racer);
      updateArch?.(racer);
      sakuraCanopy?.update(racer);
      life?.update(racer);
      const t = performance.now() / 1000;
      liftChairs?.update(t);
      frostbite?.update(t);
      if (chimney) {
        const p = chimney.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const f = (t * 0.55 + i / p.count) % 1;
          p.setXYZ(i, f * 0.9, f * 1.85, Math.sin(t * 1.2 + i * 0.8) * f * 0.38);
        }
        p.needsUpdate = true;
      }
      if (racer) updateSakura?.();
      coastQuirks?.update(t, racer);
      updateWater?.(t);
      if (skidDirty) {
        skidTex.needsUpdate = true;
        skidDirty = false;
      }
      if (snowfall) {
        const p = snowfall.pos;
        for (let i = 0; i < snowfall.speed.length; i++) {
          p[i * 3 + 1] -= snowfall.speed[i];
          p[i * 3] += 0.004;
          if (p[i * 3 + 1] < 0) {
            p[i * 3 + 1] = 30 + Math.random() * 4;
            p[i * 3] = (Math.random() - 0.5) * WORLD;
            p[i * 3 + 2] = (Math.random() - 0.5) * WORLD;
          }
        }
        (snowfall.points.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      }
      updateMesa?.();
    },
  };
  if (breaker) {
    const update = world.update;
    world.update = (racer) => {
      update(racer);
      breaker.update(performance.now() / 1000);
    };
  }
  scene.add(group);
  return world;
}
