// src/telemetry.ts — lightweight, privacy-friendly visitor & funnel beacon.
// Fires non-blocking POST /api/telemetry events; fails silently when offline.

import { apiFetch } from './account';

type TelemetryType = 'visit' | 'heartbeat' | 'race_start' | 'room_join';

const SID_KEY = 'pixel-drift:sid';
const HEARTBEAT_MS = 120_000;
const gamePixBuild = import.meta.env.MODE === 'gamepix';

let cachedSid: string | null = null;
let heartbeatStarted = false;

function visitorSid(): string {
  if (cachedSid) return cachedSid;
  try {
    const existing = sessionStorage.getItem(SID_KEY);
    if (existing && existing.length >= 8) {
      cachedSid = existing;
      return existing;
    }
  } catch { /* private/sandboxed iframe */ }
  const next = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  cachedSid = next;
  try { sessionStorage.setItem(SID_KEY, next); } catch { /* ignore */ }
  return next;
}

function detectChannel(): string {
  if (gamePixBuild) return 'gamepix';
  const host = typeof location !== 'undefined' ? location.hostname.toLowerCase() : '';
  if (host.includes('itch.zone') || host.includes('itch.io') || host.includes('hwcdn.net')) return 'itch';
  if (host.includes('github.io')) return 'mirror';
  if (host.includes('devdrift')) return 'dev';
  if (host.includes('drift.lucasian.tech') || host.includes('iammridul.me') || host === 'localhost' || host === '127.0.0.1') return 'web';
  return 'other';
}

function detectDevice(): 'mobile' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const mobileUa = /mobile|android|iphone|ipad/i.test(navigator.userAgent || '');
  return coarse || mobileUa ? 'mobile' : 'desktop';
}

export function trackEvent(type: TelemetryType, map?: string): void {
  try {
    void apiFetch('/api/telemetry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type,
        sid: visitorSid(),
        channel: detectChannel(),
        device: detectDevice(),
        ...(map ? { map } : {}),
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* telemetry is best-effort only */
  }
}

export function startTelemetry(currentMap: () => string): void {
  trackEvent('visit', currentMap());
  if (heartbeatStarted || typeof window === 'undefined') return;
  heartbeatStarted = true;
  window.setInterval(() => {
    if (document.visibilityState === 'visible') trackEvent('heartbeat', currentMap());
  }, HEARTBEAT_MS);
}
