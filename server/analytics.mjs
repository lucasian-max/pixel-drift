// server/analytics.mjs — dependency-free, privacy-friendly visitor & funnel telemetry.
// Persists daily aggregates to server/data/analytics.json (atomic debounced writes).
// Never stores raw IP addresses; visitor IDs are one-way hashed with a local salt.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SAVE_DEBOUNCE_MS = 2000;
const LIVE_TTL_MS = 3 * 60 * 1000;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 120;
const MAX_VISITORS_PER_DAY = 50_000;

export const VALID_TYPES = new Set(['visit', 'heartbeat', 'race_start', 'room_join']);
export const VALID_CHANNELS = new Set(['web', 'itch', 'gamepix', 'mirror', 'dev', 'other']);
export const VALID_DEVICES = new Set(['desktop', 'mobile']);
const MAP_RE = /^[a-z0-9_-]{1,32}$/;

function dayKey(ts) {
  return new Date(ts).toISOString().slice(0, 10);
}

function emptyDay() {
  return {
    pageviews: 0,
    visitors: [],
    raceStarts: 0,
    raceVisitors: [],
    roomJoins: 0,
    channels: {},
    devices: {},
    maps: {},
    hourly: Array(24).fill(0),
    hourlyVisitors: Array.from({ length: 24 }, () => []),
  };
}

export function inferChannel(originOrHost = '') {
  const s = String(originOrHost).toLowerCase();
  if (!s) return 'web';
  if (s.includes('gamepix')) return 'gamepix';
  if (s.includes('itch.zone') || s.includes('itch.io') || s.includes('hwcdn.net')) return 'itch';
  if (s.includes('github.io')) return 'mirror';
  if (s.includes('devdrift')) return 'dev';
  if (s.includes('drift.lucasian.tech') || s.includes('iammridul.me') || s.includes('localhost') || s.includes('127.0.0.1')) return 'web';
  return 'other';
}

export class AnalyticsStore {
  constructor(dataPath, now = Date.now) {
    this.dataPath = dataPath;
    this.now = now;
    this.salt = crypto.randomBytes(16).toString('hex');
    this.days = {};
    this._daySets = new Map(); // day -> { visitors: Set, raceVisitors: Set }
    this.live = new Map(); // visitorHash -> { lastSeen, channel, device, map, state }
    this.hits = new Map(); // ip -> timestamps[]
    this._timer = null;
    this._dirty = false;
    this._load();
    fs.mkdirSync(path.dirname(this.dataPath), { recursive: true });
  }

  _load() {
    let raw;
    try {
      raw = fs.readFileSync(this.dataPath, 'utf8');
    } catch {
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed.salt === 'string' && parsed.salt.length >= 16) this.salt = parsed.salt;
      if (parsed.days && typeof parsed.days === 'object') {
        for (const [day, d] of Object.entries(parsed.days)) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !d || typeof d !== 'object') continue;
          const clean = emptyDay();
          clean.pageviews = Number(d.pageviews) || 0;
          clean.visitors = Array.isArray(d.visitors) ? d.visitors.filter((v) => typeof v === 'string') : [];
          clean.raceStarts = Number(d.raceStarts) || 0;
          clean.raceVisitors = Array.isArray(d.raceVisitors) ? d.raceVisitors.filter((v) => typeof v === 'string') : [];
          clean.roomJoins = Number(d.roomJoins) || 0;
          if (d.channels && typeof d.channels === 'object') clean.channels = { ...d.channels };
          if (d.devices && typeof d.devices === 'object') clean.devices = { ...d.devices };
          if (d.maps && typeof d.maps === 'object') clean.maps = { ...d.maps };
          if (Array.isArray(d.hourly) && d.hourly.length === 24) {
            clean.hourly = d.hourly.map((n) => Number(n) || 0);
          }
          if (Array.isArray(d.hourlyVisitors) && d.hourlyVisitors.length === 24) {
            clean.hourlyVisitors = d.hourlyVisitors.map((a) => (
              Array.isArray(a) ? a.filter((v) => typeof v === 'string') : []
            ));
          }
          this.days[day] = clean;
          this._daySets.set(day, {
            visitors: new Set(clean.visitors),
            raceVisitors: new Set(clean.raceVisitors),
            hourlyVisitors: clean.hourlyVisitors.map((a) => new Set(a)),
          });
        }
      }
    } catch (err) {
      console.error(`[analytics] could not parse ${this.dataPath} (${err.message}); starting fresh`);
    }
  }

  _scheduleSave() {
    this._dirty = true;
    if (this._timer !== null) return;
    this._timer = setTimeout(() => {
      this._timer = null;
      if (!this._dirty) return;
      try {
        this.flush();
      } catch (err) {
        console.error('[analytics] save failed:', err.message);
        this._dirty = true;
      }
    }, SAVE_DEBOUNCE_MS);
  }

  flush() {
    if (!this._dirty) return;
    this._dirty = false;
    const tmp = `${this.dataPath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify({ salt: this.salt, days: this.days }));
    fs.renameSync(tmp, this.dataPath);
  }

  close() {
    if (this._timer !== null) {
      clearTimeout(this._timer);
      this._timer = null;
    }
    this.flush();
  }

  rateLimited(ip) {
    const now = this.now();
    const list = (this.hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
    list.push(now);
    this.hits.set(ip, list);
    if (this.hits.size > 10_000) {
      for (const [k, v] of this.hits) {
        if (v.every((t) => now - t >= RATE_WINDOW_MS)) this.hits.delete(k);
      }
    }
    return list.length > RATE_MAX;
  }

  _hashVisitor(raw) {
    return crypto.createHash('sha256').update(`${this.salt}:${raw}`).digest('hex').slice(0, 12);
  }

  _day(day) {
    if (!this.days[day]) {
      this.days[day] = emptyDay();
      this._daySets.set(day, {
        visitors: new Set(),
        raceVisitors: new Set(),
        hourlyVisitors: Array.from({ length: 24 }, () => new Set()),
      });
    }
    return { bucket: this.days[day], sets: this._daySets.get(day) };
  }

  record(payload = {}, meta = {}) {
    const type = typeof payload.type === 'string' && VALID_TYPES.has(payload.type) ? payload.type : null;
    if (!type) return false;

    const now = this.now();
    const day = dayKey(now);
    const hour = new Date(now).getUTCHours();
    const rawId = typeof payload.sid === 'string' && payload.sid.length >= 6
      ? payload.sid.slice(0, 64)
      : `${meta.ip || 'anon'}:${meta.ua || ''}`;
    const vid = this._hashVisitor(rawId);

    const channel = typeof payload.channel === 'string' && VALID_CHANNELS.has(payload.channel)
      ? payload.channel
      : inferChannel(meta.origin || meta.host || '');
    const device = typeof payload.device === 'string' && VALID_DEVICES.has(payload.device)
      ? payload.device
      : /mobile|android|iphone|ipad/i.test(meta.ua || '') ? 'mobile' : 'desktop';
    const map = typeof payload.map === 'string' && MAP_RE.test(payload.map) ? payload.map : null;

    this.live.set(vid, {
      lastSeen: now,
      channel,
      device,
      map,
      state: type === 'race_start' ? 'racing' : type === 'room_join' ? 'room' : 'browsing',
    });

    const { bucket, sets } = this._day(day);
    let mutated = false;
    if (!sets.visitors.has(vid) && sets.visitors.size < MAX_VISITORS_PER_DAY) {
      sets.visitors.add(vid);
      bucket.visitors.push(vid);
      mutated = true;
    }
    if (!sets.hourlyVisitors[hour].has(vid) && sets.hourlyVisitors[hour].size < MAX_VISITORS_PER_DAY) {
      sets.hourlyVisitors[hour].add(vid);
      bucket.hourlyVisitors[hour].push(vid);
      mutated = true;
    }

    if (type === 'visit') {
      bucket.pageviews++;
      bucket.channels[channel] = (bucket.channels[channel] || 0) + 1;
      bucket.devices[device] = (bucket.devices[device] || 0) + 1;
      bucket.hourly[hour] = (bucket.hourly[hour] || 0) + 1;
      this._scheduleSave();
    } else if (type === 'race_start') {
      bucket.raceStarts++;
      if (!sets.raceVisitors.has(vid) && sets.raceVisitors.size < MAX_VISITORS_PER_DAY) {
        sets.raceVisitors.add(vid);
        bucket.raceVisitors.push(vid);
      }
      if (map) bucket.maps[map] = (bucket.maps[map] || 0) + 1;
      this._scheduleSave();
    } else if (type === 'room_join') {
      bucket.roomJoins++;
      this._scheduleSave();
    } else if (mutated) {
      this._scheduleSave();
    }
    return true;
  }

  pruneLive() {
    const cutoff = this.now() - LIVE_TTL_MS;
    for (const [vid, info] of this.live) {
      if (info.lastSeen < cutoff) this.live.delete(vid);
    }
  }

  query({ sinceMs = 0 } = {}) {
    this.pruneLive();
    const sinceDay = sinceMs > 0 ? dayKey(sinceMs) : '';

    const uniqueVisitors = new Set();
    const uniqueRacers = new Set();
    let pageviews = 0;
    let raceStarts = 0;
    let roomJoins = 0;
    const channels = {};
    const devices = {};
    const maps = {};
    const hourly = Array(24).fill(0);
    const byHour = {};
    const daily = [];

    for (const day of Object.keys(this.days).sort()) {
      if (sinceDay && day < sinceDay) continue;
      const d = this.days[day];
      pageviews += d.pageviews;
      raceStarts += d.raceStarts;
      roomJoins += d.roomJoins;
      for (const v of d.visitors) uniqueVisitors.add(v);
      for (const v of d.raceVisitors) uniqueRacers.add(v);
      for (const [k, v] of Object.entries(d.channels)) channels[k] = (channels[k] || 0) + v;
      for (const [k, v] of Object.entries(d.devices)) devices[k] = (devices[k] || 0) + v;
      for (const [k, v] of Object.entries(d.maps)) maps[k] = (maps[k] || 0) + v;
      for (let h = 0; h < 24; h++) {
        const pv = d.hourly[h] || 0;
        const trackedVis = d.hourlyVisitors?.[h]?.length || 0;
        const vis = trackedVis > 0 ? trackedVis : (pv > 0 ? Math.min(pv, d.visitors.length || pv) : 0);
        hourly[h] += pv;
        if (pv > 0 || vis > 0) {
          byHour[`${day}T${String(h).padStart(2, '0')}`] = { pageviews: pv, visitors: vis };
        }
      }
      daily.push({
        day,
        pageviews: d.pageviews,
        visitors: d.visitors.length,
        raceStarts: d.raceStarts,
        racers: d.raceVisitors.length,
        roomJoins: d.roomJoins,
      });
    }

    const liveByChannel = {};
    const liveByDevice = {};
    let liveRacing = 0;
    for (const info of this.live.values()) {
      liveByChannel[info.channel] = (liveByChannel[info.channel] || 0) + 1;
      liveByDevice[info.device] = (liveByDevice[info.device] || 0) + 1;
      if (info.state === 'racing' || info.state === 'room') liveRacing++;
    }

    return {
      liveNow: this.live.size,
      liveRacing,
      liveByChannel,
      liveByDevice,
      pageviews,
      uniqueVisitors: uniqueVisitors.size,
      raceStarts,
      uniqueRacers: uniqueRacers.size,
      roomJoins,
      channels,
      devices,
      maps,
      hourly,
      byHour,
      daily,
    };
  }
}
