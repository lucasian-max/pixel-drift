import type { LapTracePoint } from './account';
import { LAP_TRACE_SAMPLE_MS, MAX_LAP_TIME_MS, MAX_LAP_TRACE_POINTS } from './lap-limits.mjs';

const sampleIntervals = new WeakMap<LapTracePoint[], number>();

export function startLapTrace(start: Omit<LapTracePoint, 't' | 'e'>): LapTracePoint[] {
  return [{ ...start, t: 0 }];
}

function appendTracePoints(trace: LapTracePoint[], ...points: LapTracePoint[]): void {
  if (trace.length + points.length > MAX_LAP_TRACE_POINTS) {
    let kept = 0;
    for (let i = 0; i < trace.length; i++) {
      const point = trace[i];
      if (i % 2 === 0 || i === trace.length - 1 || point.e || trace[i + 1]?.e === 'blink') {
        trace[kept++] = point;
      }
    }
    trace.length = kept;
    sampleIntervals.set(trace, (sampleIntervals.get(trace) ?? LAP_TRACE_SAMPLE_MS) * 2);
  }
  if (trace.length + points.length <= MAX_LAP_TRACE_POINTS) trace.push(...points);
}

export function appendLapTracePoint(trace: LapTracePoint[], point: LapTracePoint): void {
  appendTracePoints(trace, point);
}

export function recordLapSample(trace: LapTracePoint[], t: number, x: number, z: number, h: number, s: number): void {
  const interval = sampleIntervals.get(trace) ?? LAP_TRACE_SAMPLE_MS;
  if (t > MAX_LAP_TIME_MS || t - (trace.at(-1)?.t ?? -Infinity) < interval) return;
  appendLapTracePoint(trace, { x: +x.toFixed(2), z: +z.toFixed(2), h: +h.toFixed(2), s: +s.toFixed(2), t });
}

export function appendTunnelBlink(trace: LapTracePoint[], departure: LapTracePoint, landing: LapTracePoint): void {
  if (departure.t > MAX_LAP_TIME_MS) return;
  const last = trace[trace.length - 1];
  const blink = { ...landing, e: 'blink' } as const;
  if (!last || last.x !== departure.x || last.z !== departure.z || last.t !== departure.t) {
    appendTracePoints(trace, departure, blink);
  }
  else appendTracePoints(trace, blink);
}
