import type { LapTracePoint } from './account';

export function appendTunnelBlink(trace: LapTracePoint[], departure: LapTracePoint, landing: LapTracePoint): void {
  const last = trace[trace.length - 1];
  if (!last || last.x !== departure.x || last.z !== departure.z) trace.push(departure);
  trace.push({ ...landing, e: 'blink' });
}
