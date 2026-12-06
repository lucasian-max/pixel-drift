// server/admin-stats.mjs — rich admin analytics aggregator for Pixel Drift.
// Reads public properties of Store, Rooms, AnalyticsStore, and listRuns()
// without modifying store.mjs's core schema. Zero external dependencies.

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

export const VALID_RANGES = new Set(['24h', '7d', '30d', 'all']);
export const VALID_SCOPES = new Set(['current', 'all']);

const CHANNEL_LABELS = {
  web: 'drift.lucasian.tech',
  itch: 'itch.io',
  gamepix: 'GamePix',
  mirror: 'GitHub Pages',
  dev: 'devdrift',
  other: 'Other / Direct',
};

function parseIso(iso) {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : 0;
}

function dayKey(ts) {
  return new Date(ts).toISOString().slice(0, 10);
}

function hourKey(ts) {
  return new Date(ts).toISOString().slice(0, 13);
}

function pctDelta(cur, prev) {
  if (prev === 0) return cur > 0 ? 100 : 0;
  return Math.round(((cur - prev) / prev) * 100);
}

function percentile(sorted, p) {
  if (!sorted.length) return null;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * p)));
  return sorted[idx];
}

function buildHistogram(values, buckets = 10) {
  if (values.length < 2) return [];
  const sorted = [...values].sort((a, b) => a - b);
  // Trim extreme top 5% outliers so one 10-minute AFK lap doesn't crush the histogram
  const trimIdx = Math.max(1, Math.floor(sorted.length * 0.95));
  const min = sorted[0];
  const max = Math.max(min + 100, sorted[trimIdx - 1] || sorted[sorted.length - 1]);
  const width = Math.max(50, Math.ceil((max - min) / buckets));
  const out = Array.from({ length: buckets }, (_, i) => ({
    fromMs: min + i * width,
    toMs: min + (i + 1) * width,
    count: 0,
  }));
  for (const v of sorted) {
    const idx = Math.min(buckets - 1, Math.max(0, Math.floor((v - min) / width)));
    out[idx].count++;
  }
  return out;
}

function rangeBounds(range, nowMs) {
  if (range === '24h') return { sinceMs: nowMs - DAY_MS, prevSinceMs: nowMs - 2 * DAY_MS, windowMs: DAY_MS };
  if (range === '7d') return { sinceMs: nowMs - 7 * DAY_MS, prevSinceMs: nowMs - 14 * DAY_MS, windowMs: 7 * DAY_MS };
  if (range === '30d') return { sinceMs: nowMs - 30 * DAY_MS, prevSinceMs: nowMs - 60 * DAY_MS, windowMs: 30 * DAY_MS };
  return { sinceMs: 0, prevSinceMs: 0, windowMs: 0 };
}

export function buildAdminAnalytics({
  store,
  rooms = null,
  analytics = null,
  mapNames = {},
  runs = null,
  range = '7d',
  layoutScope = 'current',
  now = Date.now,
}) {
  const safeRange = VALID_RANGES.has(range) ? range : '7d';
  const safeScope = VALID_SCOPES.has(layoutScope) ? layoutScope : 'current';
  const nowMs = now();
  const { sinceMs, prevSinceMs } = rangeBounds(safeRange, nowMs);

  const allUsers = Array.isArray(store.db?.users) ? store.db.users : [];
  const allLaps = Array.isArray(store.db?.laps) ? store.db.laps : [];
  const scopedLaps = safeScope === 'current'
    ? allLaps.filter((l) => store.isCurrentLayout(l))
    : allLaps;

  const inRangeLaps = [];
  const prevRangeLaps = [];
  const dauSet = new Set();
  const wauSet = new Set();
  const mauSet = new Set();

  for (const lap of scopedLaps) {
    const ts = parseIso(lap.at);
    if (ts >= nowMs - DAY_MS) dauSet.add(lap.username);
    if (ts >= nowMs - 7 * DAY_MS) wauSet.add(lap.username);
    if (ts >= nowMs - 30 * DAY_MS) mauSet.add(lap.username);
    if (sinceMs === 0 || ts >= sinceMs) inRangeLaps.push(lap);
    else if (prevSinceMs > 0 && ts >= prevSinceMs && ts < sinceMs) prevRangeLaps.push(lap);
  }

  // Active sessions
  const activeSessionUsers = new Set();
  let activeSessions = 0;
  if (store.sessions instanceof Map) {
    for (const s of store.sessions.values()) {
      if (s && s.expires > nowMs) {
        activeSessions++;
        activeSessionUsers.add(s.userId);
      }
    }
  }

  // Account signups
  let newAccounts = 0;
  let prevNewAccounts = 0;
  const userByName = new Map();
  for (const u of allUsers) {
    userByName.set(u.username, u);
    const ts = parseIso(u.createdAt);
    if (sinceMs === 0 || ts >= sinceMs) newAccounts++;
    else if (prevSinceMs > 0 && ts >= prevSinceMs && ts < sinceMs) prevNewAccounts++;
  }

  // Visitor & funnel analytics
  const curTraffic = analytics ? analytics.query({ sinceMs }) : null;
  const prevTraffic = analytics && prevSinceMs > 0 ? analytics.query({ sinceMs: prevSinceMs }) : null;
  const prevVisitors = prevTraffic ? Math.max(0, prevTraffic.uniqueVisitors - (curTraffic?.uniqueVisitors ?? 0)) : 0;

  // Driver aggregates across ALL scoped laps (for retention & directory) and in-range laps
  const driverDaysAll = new Map(); // username -> Set(YYYY-MM-DD)
  const driverDaysRange = new Map();
  const prevDriversSet = new Set(prevRangeLaps.map((l) => l.username));
  const curDriversSet = new Set();

  for (const l of scopedLaps) {
    const d = l.at ? String(l.at).slice(0, 10) : '';
    if (!driverDaysAll.has(l.username)) driverDaysAll.set(l.username, new Set());
    if (d) driverDaysAll.get(l.username).add(d);
  }
  for (const l of inRangeLaps) {
    curDriversSet.add(l.username);
    const d = l.at ? String(l.at).slice(0, 10) : '';
    if (!driverDaysRange.has(l.username)) driverDaysRange.set(l.username, new Set());
    if (d) driverDaysRange.get(l.username).add(d);
  }

  let returningAll = 0;
  for (const days of driverDaysAll.values()) if (days.size >= 2) returningAll++;
  let returningInRange = 0;
  for (const u of curDriversSet) if ((driverDaysAll.get(u)?.size ?? 0) >= 2) returningInRange++;
  const returningRatePct = curDriversSet.size > 0 ? Math.round((returningInRange / curDriversSet.size) * 100) : 0;

  // Time series
  const seriesMap = new Map();
  if (safeRange === '24h') {
    for (let i = 23; i >= 0; i--) {
      const ts = nowMs - i * HOUR_MS;
      const key = hourKey(ts);
      seriesMap.set(key, {
        key,
        label: key.slice(11, 13) + ':00',
        laps: 0,
        driverSet: new Set(),
        signups: 0,
        visitors: 0,
        pageviews: 0,
        raceStarts: 0,
      });
    }
    for (const l of inRangeLaps) {
      const b = seriesMap.get(hourKey(parseIso(l.at)));
      if (b) { b.laps++; b.driverSet.add(l.username); }
    }
    for (const u of allUsers) {
      const ts = parseIso(u.createdAt);
      if (ts >= sinceMs) {
        const b = seriesMap.get(hourKey(ts));
        if (b) b.signups++;
      }
    }
    if (curTraffic) {
      // Distribute today's hourly counts into matching UTC hour slots
      for (const b of seriesMap.values()) {
        const h = Number(b.key.slice(11, 13));
        b.pageviews = curTraffic.hourly[h] || 0;
      }
    }
  } else {
    const daysCount = safeRange === '7d' ? 7 : safeRange === '30d' ? 30 : 0;
    if (daysCount > 0) {
      for (let i = daysCount - 1; i >= 0; i--) {
        const key = dayKey(nowMs - i * DAY_MS);
        seriesMap.set(key, {
          key,
          label: key.slice(5),
          laps: 0,
          driverSet: new Set(),
          signups: 0,
          visitors: 0,
          pageviews: 0,
          raceStarts: 0,
        });
      }
    } else {
      // 'all': seed all days seen in laps, signups, or traffic
      const allDays = new Set();
      for (const l of scopedLaps) if (l.at) allDays.add(String(l.at).slice(0, 10));
      for (const u of allUsers) if (u.createdAt) allDays.add(String(u.createdAt).slice(0, 10));
      if (curTraffic) for (const d of curTraffic.daily) allDays.add(d.day);
      const sortedDays = [...allDays].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().slice(-90);
      if (!sortedDays.length) sortedDays.push(dayKey(nowMs));
      for (const key of sortedDays) {
        seriesMap.set(key, {
          key,
          label: key.slice(5),
          laps: 0,
          driverSet: new Set(),
          signups: 0,
          visitors: 0,
          pageviews: 0,
          raceStarts: 0,
        });
      }
    }
    for (const l of inRangeLaps) {
      const b = seriesMap.get(String(l.at ?? '').slice(0, 10));
      if (b) { b.laps++; b.driverSet.add(l.username); }
    }
    for (const u of allUsers) {
      const ts = parseIso(u.createdAt);
      if (sinceMs === 0 || ts >= sinceMs) {
        const b = seriesMap.get(String(u.createdAt ?? '').slice(0, 10));
        if (b) b.signups++;
      }
    }
    if (curTraffic) {
      for (const d of curTraffic.daily) {
        const b = seriesMap.get(d.day);
        if (b) {
          b.visitors = d.visitors;
          b.pageviews = d.pageviews;
          b.raceStarts = d.raceStarts;
        }
      }
    }
  }

  const series = [...seriesMap.values()].map((b) => ({
    key: b.key,
    label: b.label,
    laps: b.laps,
    drivers: b.driverSet.size,
    signups: b.signups,
    visitors: b.visitors,
    pageviews: b.pageviews,
    raceStarts: b.raceStarts,
  }));

  // 7 x 24 heatmap (UTC day-of-week x hour)
  const heatmap = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const l of inRangeLaps) {
    const ts = parseIso(l.at);
    if (!ts) continue;
    const d = new Date(ts);
    heatmap[d.getUTCDay()][d.getUTCHours()]++;
  }

  // Circuits breakdown
  const circuitIds = new Set([...Object.keys(mapNames), ...inRangeLaps.map((l) => l.map)]);
  const circuitMap = new Map();
  for (const id of circuitIds) {
    circuitMap.set(id, {
      id,
      name: mapNames[id] ?? id,
      layout: store.layoutFor?.(id) ?? null,
      laps: 0,
      msList: [],
      msSum: 0,
      speedSum: 0,
      speedN: 0,
      offSum: 0,
      offN: 0,
      blinkSum: 0,
      blinkN: 0,
      bestMs: null,
      bestUser: null,
      bestCar: null,
      lastAt: null,
      players: new Set(),
      cars: new Map(),
    });
  }

  // Cars breakdown
  const carMap = new Map();
  let bestLap = null;

  for (const l of inRangeLaps) {
    if (!bestLap || l.ms < bestLap.ms) bestLap = l;
    const c = circuitMap.get(l.map);
    if (c) {
      c.laps++;
      c.msList.push(l.ms);
      c.msSum += l.ms;
      c.players.add(l.username);
      if (c.bestMs === null || l.ms < c.bestMs) {
        c.bestMs = l.ms;
        c.bestUser = l.username;
        c.bestCar = l.car ?? null;
      }
      if (!c.lastAt || l.at > c.lastAt) c.lastAt = l.at;
      if (Number.isFinite(l.summary?.avgSpeed)) { c.speedSum += l.summary.avgSpeed; c.speedN++; }
      if (Number.isFinite(l.summary?.maxOffTrack)) { c.offSum += l.summary.maxOffTrack; c.offN++; }
      if (Number.isFinite(l.summary?.blinks)) { c.blinkSum += l.summary.blinks; c.blinkN++; }

      if (l.car) {
        let cc = c.cars.get(l.car);
        if (!cc) { cc = { car: l.car, laps: 0, msSum: 0, bestMs: null }; c.cars.set(l.car, cc); }
        cc.laps++;
        cc.msSum += l.ms;
        if (cc.bestMs === null || l.ms < cc.bestMs) cc.bestMs = l.ms;
      }
    }

    if (l.car) {
      let car = carMap.get(l.car);
      if (!car) {
        car = {
          car: l.car,
          laps: 0,
          msList: [],
          msSum: 0,
          speedSum: 0,
          speedN: 0,
          offSum: 0,
          offN: 0,
          blinkSum: 0,
          blinkN: 0,
          bestMs: null,
          bestUser: null,
          bestMap: null,
          players: new Set(),
          byCircuit: new Map(),
        };
        carMap.set(l.car, car);
      }
      car.laps++;
      car.msList.push(l.ms);
      car.msSum += l.ms;
      car.players.add(l.username);
      if (car.bestMs === null || l.ms < car.bestMs) {
        car.bestMs = l.ms;
        car.bestUser = l.username;
        car.bestMap = l.map;
      }
      if (Number.isFinite(l.summary?.avgSpeed)) { car.speedSum += l.summary.avgSpeed; car.speedN++; }
      if (Number.isFinite(l.summary?.maxOffTrack)) { car.offSum += l.summary.maxOffTrack; car.offN++; }
      if (Number.isFinite(l.summary?.blinks)) { car.blinkSum += l.summary.blinks; car.blinkN++; }

      let bc = car.byCircuit.get(l.map);
      if (!bc) { bc = { laps: 0, msSum: 0, bestMs: null }; car.byCircuit.set(l.map, bc); }
      bc.laps++;
      bc.msSum += l.ms;
      if (bc.bestMs === null || l.ms < bc.bestMs) bc.bestMs = l.ms;
    }
  }

  const totalRangeLaps = inRangeLaps.length;
  const circuits = [...circuitMap.values()].map((c) => {
    const sorted = [...c.msList].sort((a, b) => a - b);
    const board = store.topTimes ? store.topTimes(c.id, 15) : [];
    const wr = board[0]?.ms ?? null;
    // Enrich leaderboard rows with car from current times
    const bestByUser = new Map();
    for (const t of store.db?.times ?? []) {
      if (t.map === c.id && store.isCurrentLayout(t)) {
        const cur = bestByUser.get(t.username);
        if (!cur || t.ms < cur.ms) bestByUser.set(t.username, t);
      }
    }
    const leaderboard = board.map((row) => ({
      ...row,
      car: bestByUser.get(row.username)?.car ?? null,
      gapMs: wr != null ? row.ms - wr : 0,
    }));
    const carMeta = [...c.cars.values()]
      .map((cc) => ({
        car: cc.car,
        laps: cc.laps,
        sharePct: c.laps > 0 ? Math.round((cc.laps / c.laps) * 100) : 0,
        bestMs: cc.bestMs,
        avgMs: Math.round(cc.msSum / cc.laps),
      }))
      .sort((a, b) => b.laps - a.laps);

    return {
      id: c.id,
      name: c.name,
      layout: c.layout,
      laps: c.laps,
      sharePct: totalRangeLaps > 0 ? Math.round((c.laps / totalRangeLaps) * 100) : 0,
      players: c.players.size,
      bestMs: c.bestMs,
      bestUser: c.bestUser,
      bestCar: c.bestCar,
      p10Ms: percentile(sorted, 0.1),
      p50Ms: percentile(sorted, 0.5),
      p90Ms: percentile(sorted, 0.9),
      avgMs: c.laps > 0 ? Math.round(c.msSum / c.laps) : null,
      avgSpeed: c.speedN > 0 ? Math.round((c.speedSum / c.speedN) * 10) / 10 : null,
      avgOffTrack: c.offN > 0 ? Math.round((c.offSum / c.offN) * 10) / 10 : null,
      avgBlinks: c.blinkN > 0 ? Math.round((c.blinkSum / c.blinkN) * 10) / 10 : null,
      lastAt: c.lastAt,
      raceStarts: curTraffic?.maps?.[c.id] ?? 0,
      histogram: buildHistogram(sorted, 8),
      leaderboard,
      carMeta,
    };
  }).sort((a, b) => b.laps - a.laps || a.name.localeCompare(b.name));

  const totalCarLaps = [...carMap.values()].reduce((acc, c) => acc + c.laps, 0);
  const cars = [...carMap.values()].map((c) => {
    const sorted = [...c.msList].sort((a, b) => a - b);
    const byCircuit = {};
    for (const [mid, bc] of c.byCircuit) {
      const mTotal = circuitMap.get(mid)?.laps || 1;
      byCircuit[mid] = {
        laps: bc.laps,
        sharePct: Math.round((bc.laps / mTotal) * 100),
        bestMs: bc.bestMs,
        avgMs: Math.round(bc.msSum / bc.laps),
      };
    }
    return {
      car: c.car,
      laps: c.laps,
      sharePct: totalCarLaps > 0 ? Math.round((c.laps / totalCarLaps) * 100) : 0,
      players: c.players.size,
      bestMs: c.bestMs,
      bestUser: c.bestUser,
      bestMap: c.bestMap,
      p50Ms: percentile(sorted, 0.5),
      avgMs: Math.round(c.msSum / c.laps),
      avgSpeed: c.speedN > 0 ? Math.round((c.speedSum / c.speedN) * 10) / 10 : null,
      avgOffTrack: c.offN > 0 ? Math.round((c.offSum / c.offN) * 10) / 10 : null,
      avgBlinks: c.blinkN > 0 ? Math.round((c.blinkSum / c.blinkN) * 10) / 10 : null,
      byCircuit,
    };
  }).sort((a, b) => b.laps - a.laps || (a.bestMs ?? Infinity) - (b.bestMs ?? Infinity));

  // Player directory (every registered user + any driver in laps)
  const playerMap = new Map();
  for (const u of allUsers) {
    playerMap.set(u.username, {
      username: u.username,
      role: store.admins?.has(u.username) ? 'admin' : (u.role || 'player'),
      createdAt: u.createdAt ?? null,
      lastLoginAt: u.lastLoginAt ?? null,
      loginCount: u.loginCount ?? 0,
      laps: 0,
      inRangeLaps: 0,
      maps: new Set(),
      carCounts: new Map(),
      bestMs: null,
      bestMap: null,
      speedSum: 0,
      speedN: 0,
      firstLapAt: null,
      lastLapAt: null,
      hasActiveSession: activeSessionUsers.has(u.id),
      perMap: {},
    });
  }
  for (const l of scopedLaps) {
    let p = playerMap.get(l.username);
    if (!p) {
      p = {
        username: l.username,
        role: store.admins?.has(l.username) ? 'admin' : 'player',
        createdAt: null,
        lastLoginAt: null,
        loginCount: 0,
        laps: 0,
        inRangeLaps: 0,
        maps: new Set(),
        carCounts: new Map(),
        bestMs: null,
        bestMap: null,
        speedSum: 0,
        speedN: 0,
        firstLapAt: null,
        lastLapAt: null,
        hasActiveSession: false,
        perMap: {},
      };
      playerMap.set(l.username, p);
    }
    p.laps++;
    if (sinceMs === 0 || parseIso(l.at) >= sinceMs) p.inRangeLaps++;
    p.maps.add(l.map);
    if (l.car) p.carCounts.set(l.car, (p.carCounts.get(l.car) || 0) + 1);
    if (p.bestMs === null || l.ms < p.bestMs) { p.bestMs = l.ms; p.bestMap = l.map; }
    if (Number.isFinite(l.summary?.avgSpeed)) { p.speedSum += l.summary.avgSpeed; p.speedN++; }
    if (!p.firstLapAt || l.at < p.firstLapAt) p.firstLapAt = l.at;
    if (!p.lastLapAt || l.at > p.lastLapAt) p.lastLapAt = l.at;
    const pm = p.perMap[l.map] ?? { bestMs: null, laps: 0, car: null, lastAt: null };
    pm.laps++;
    if (pm.bestMs === null || l.ms < pm.bestMs) { pm.bestMs = l.ms; pm.car = l.car ?? pm.car; }
    if (!pm.lastAt || l.at > pm.lastAt) pm.lastAt = l.at;
    p.perMap[l.map] = pm;
  }

  const lapsBuckets = [
    { label: '0 laps', min: 0, max: 0, count: 0 },
    { label: '1 lap', min: 1, max: 1, count: 0 },
    { label: '2–5', min: 2, max: 5, count: 0 },
    { label: '6–20', min: 6, max: 20, count: 0 },
    { label: '21–50', min: 21, max: 50, count: 0 },
    { label: '50+', min: 51, max: Infinity, count: 0 },
  ];

  let powerDrivers = 0;
  const players = [...playerMap.values()].map((p) => {
    let favCar = null;
    let favCount = 0;
    for (const [car, cnt] of p.carCounts) {
      if (cnt > favCount) { favCar = car; favCount = cnt; }
    }
    if (p.laps >= 10) powerDrivers++;
    for (const b of lapsBuckets) {
      if (p.laps >= b.min && p.laps <= b.max) { b.count++; break; }
    }
    return {
      username: p.username,
      role: p.role,
      createdAt: p.createdAt,
      lastLoginAt: p.lastLoginAt,
      loginCount: p.loginCount,
      laps: p.laps,
      inRangeLaps: p.inRangeLaps,
      mapsPlayed: p.maps.size,
      favoriteCar: favCar,
      bestMs: p.bestMs,
      bestMap: p.bestMap,
      avgSpeed: p.speedN > 0 ? Math.round((p.speedSum / p.speedN) * 10) / 10 : null,
      activeDays: driverDaysAll.get(p.username)?.size ?? 0,
      firstLapAt: p.firstLapAt,
      lastLapAt: p.lastLapAt,
      hasActiveSession: p.hasActiveSession,
      perMap: p.perMap,
    };
  }).sort((a, b) => b.laps - a.laps || (a.bestMs ?? Infinity) - (b.bestMs ?? Infinity));

  // Recent laps feed (up to 60)
  const recentLaps = [...inRangeLaps]
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))
    .slice(0, 60)
    .map((l) => ({
      username: l.username,
      map: l.map,
      mapName: mapNames[l.map] ?? l.map,
      ms: l.ms,
      rawMs: l.rawMs ?? l.ms,
      bonusMs: l.bonusMs ?? 0,
      car: l.car ?? null,
      variant: l.variant ?? null,
      at: l.at,
      avgSpeed: l.summary?.avgSpeed ?? null,
      maxOffTrack: l.summary?.maxOffTrack ?? null,
      blinks: l.summary?.blinks ?? null,
      pathLength: l.summary?.pathLength ?? null,
      isCurrentLayout: store.isCurrentLayout(l),
    }));

  // Traffic channel & device breakdowns
  const totalVisits = curTraffic?.pageviews ?? 0;
  const channels = Object.entries(curTraffic?.channels ?? {})
    .map(([id, visits]) => ({
      id,
      label: CHANNEL_LABELS[id] || id,
      visits,
      sharePct: totalVisits > 0 ? Math.round((visits / totalVisits) * 100) : 0,
    }))
    .sort((a, b) => b.visits - a.visits);
  const devices = Object.entries(curTraffic?.devices ?? {})
    .map(([id, visits]) => ({
      id,
      label: id === 'mobile' ? 'Mobile / Touch' : 'Desktop',
      visits,
      sharePct: totalVisits > 0 ? Math.round((visits / totalVisits) * 100) : 0,
    }))
    .sort((a, b) => b.visits - a.visits);

  // Live multiplayer rooms
  const liveRooms = [];
  let racersOnline = 0;
  let racingRooms = 0;
  let lobbyRooms = 0;
  if (rooms?.rooms instanceof Map) {
    for (const room of rooms.rooms.values()) {
      const s = rooms.summary(room);
      if (s.players <= 0) continue;
      racersOnline += s.players;
      if (s.racing && !s.finished) racingRooms++;
      else lobbyRooms++;
      liveRooms.push({
        code: s.room,
        map: s.map,
        mapName: mapNames[s.map] ?? s.map,
        players: s.players,
        cap: s.cap,
        racing: s.racing,
        finished: s.finished,
        best: s.best,
        racers: s.racers.map((r) => ({ name: r.name, lap: r.lap, best: r.best })),
      });
    }
  }

  // Anti-cheat & integrity (reads PR #25's store.rejections or optional db fields)
  const rawRejected = Array.isArray(store.rejections) && store.rejections.length > 0
    ? store.rejections
    : Array.isArray(store.db?.rejectedLaps) && store.db.rejectedLaps.length > 0
      ? store.db.rejectedLaps
      : Array.isArray(store.db?.rejections) && store.db.rejections.length > 0
        ? store.db.rejections
        : Array.isArray(store.rejections)
          ? store.rejections
          : null;
  const rejectedInRange = rawRejected
    ? rawRejected.filter((r) => sinceMs === 0 || parseIso(r.at) >= sinceMs)
    : [];
  const reasonCounts = new Map();
  for (const r of rejectedInRange) {
    const key = r.reason || r.error || 'unknown';
    reasonCounts.set(key, (reasonCounts.get(key) || 0) + 1);
  }
  const highOffTrackLaps = inRangeLaps
    .filter((l) => (l.summary?.maxOffTrack ?? 0) >= 8 || (l.summary?.blinks ?? 0) >= 4)
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))
    .slice(0, 12)
    .map((l) => ({
      username: l.username,
      map: l.map,
      mapName: mapNames[l.map] ?? l.map,
      ms: l.ms,
      at: l.at,
      maxOffTrack: l.summary?.maxOffTrack ?? 0,
      blinks: l.summary?.blinks ?? 0,
      avgSpeed: l.summary?.avgSpeed ?? null,
    }));

  const features = store.features ? store.features() : {};

  return {
    generatedAt: new Date(nowMs).toISOString(),
    range: safeRange,
    layoutScope: safeScope,
    kpis: {
      visitors: {
        value: curTraffic?.uniqueVisitors ?? 0,
        prev: prevVisitors,
        deltaPct: pctDelta(curTraffic?.uniqueVisitors ?? 0, prevVisitors),
        pageviews: totalVisits,
        liveNow: curTraffic?.liveNow ?? 0,
        liveRacing: curTraffic?.liveRacing ?? 0,
      },
      activeDrivers: {
        value: curDriversSet.size,
        prev: prevDriversSet.size,
        deltaPct: pctDelta(curDriversSet.size, prevDriversSet.size),
        dau: dauSet.size,
        wau: wauSet.size,
        mau: mauSet.size,
        returningRatePct,
      },
      laps: {
        value: totalRangeLaps,
        prev: prevRangeLaps.length,
        deltaPct: pctDelta(totalRangeLaps, prevRangeLaps.length),
        allTime: allLaps.length,
        avgPerDriver: curDriversSet.size > 0 ? Math.round((totalRangeLaps / curDriversSet.size) * 10) / 10 : 0,
      },
      accounts: {
        total: allUsers.length,
        newInRange: newAccounts,
        prevNew: prevNewAccounts,
        deltaPct: pctDelta(newAccounts, prevNewAccounts),
        activeSessions,
        admins: [...(store.admins ?? [])],
      },
      bestLap: bestLap ? {
        ms: bestLap.ms,
        username: bestLap.username,
        map: bestLap.map,
        mapName: mapNames[bestLap.map] ?? bestLap.map,
        car: bestLap.car ?? null,
        at: bestLap.at,
      } : null,
      multiplayer: {
        activeRooms: liveRooms.length,
        racersOnline,
        racingRooms,
        lobbyRooms,
      },
    },
    series,
    funnel: {
      hasVisitorData: totalVisits > 0,
      visitors: curTraffic?.uniqueVisitors ?? 0,
      raceStarts: curTraffic?.raceStarts ?? 0,
      uniqueRacers: curTraffic?.uniqueRacers ?? 0,
      signups: newAccounts,
      completedLapDrivers: curDriversSet.size,
      returningDrivers: returningInRange,
    },
    traffic: {
      channels,
      devices,
      liveByChannel: curTraffic?.liveByChannel ?? {},
      liveByDevice: curTraffic?.liveByDevice ?? {},
      roomJoins: curTraffic?.roomJoins ?? 0,
    },
    heatmap,
    circuits,
    cars,
    players,
    retention: {
      totalDrivers: driverDaysAll.size,
      returningDrivers: returningAll,
      returningPct: driverDaysAll.size > 0 ? Math.round((returningAll / driverDaysAll.size) * 100) : 0,
      powerDrivers,
      lapsHistogram: lapsBuckets.map(({ label, count }) => ({ label, count })),
    },
    recentLaps,
    integrity: {
      features,
      botguardEnabled: features.botguard === true,
      ghostEnabled: features.ghost === true,
      lapbarEnabled: features.lapbar === true,
      rejectedAvailable: rawRejected !== null,
      rejectedTotal: rawRejected ? rawRejected.length : 0,
      rejectedInRange: rejectedInRange.length,
      rejectedByReason: [...reasonCounts.entries()]
        .map(([reason, count]) => ({ reason, count }))
        .sort((a, b) => b.count - a.count),
      recentRejected: rejectedInRange
        .sort((a, b) => String(b.at).localeCompare(String(a.at)))
        .slice(0, 20),
      highOffTrackLaps,
      lapCapWarning: !store.lapsPath && allLaps.length >= 4900,
    },
    rooms: liveRooms,
    runs: runs ?? { totals: { files: 0, episodes: 0, bytes: 0 }, users: [], recent: [] },
  };
}
