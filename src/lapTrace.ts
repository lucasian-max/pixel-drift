import type { LapTracePoint } from './account';
import { LAP_TRACE_SAMPLE_MS, MAX_LAP_TIME_MS } from './lap-limits.mjs';

export function recordLapSample(trace: LapTracePoint[], t: number, x: number, z: number, h: number, s: number): void {
  if (t > MAX_LAP_TIME_MS || t - (trace.at(-1)?.t ?? -Infinity) < LAP_TRACE_SAMPLE_MS) return;
  trace.push({ x: +x.toFixed(2), z: +z.toFixed(2), h: +h.toFixed(2), s: +s.toFixed(2), t });
}

export function appendTunnelBlink(trace: LapTracePoint[], departure: LapTracePoint, landing: LapTracePoint): void {
  if (departure.t > MAX_LAP_TIME_MS) return;
  const last = trace[trace.length - 1];
  if (!last || last.x !== departure.x || last.z !== departure.z) trace.push(departure);
  trace.push({ ...landing, e: 'blink' });
}
