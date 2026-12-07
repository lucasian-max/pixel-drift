export const DUNE_RUNNER_VARIANT: number;
export const TUNNEL_RADIUS: number;
export function circuitArc(count: number, segmentLength: (from: number, to: number) => number): number[];
export function signedCircuitArc(arc: number[], from: number, to: number): number;
export function signedTunnelProgress(arc: number[], from: number, to: number): number;
