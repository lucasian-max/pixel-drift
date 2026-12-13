export function nextLapProgress(progress: number, reset: boolean): number {
  return reset ? 0 : progress - 1;
}
