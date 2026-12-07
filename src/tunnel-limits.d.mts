export const DUNE_RUNNER_VARIANT: number;
export const TUNNEL_RADIUS: number;
export const TUNNEL_ARC_LIMIT: number;
export function circuitArc(count: number, segmentLength: (from: number, to: number) => number): number[];
export function signedCircuitArc(arc: number[], from: number, to: number): number;
