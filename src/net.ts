import * as THREE from 'three';
import { buildCarModel } from './carModel';
import { API_BASE, request } from './account';

/* Multiplayer room client. The server owns the roster and validates laps; each
   client still simulates its own car at 120 Hz and broadcasts a 20 Hz pose. */

export interface NetSelf {
  x: number; z: number; heading: number;
  speed: number; u: number; lap: number; variant: number; groundY: number;
}

export interface GridStart { x: number; z: number; heading: number }

interface NetState {
  id: string; name: string; slot: number; place: number;
  x: number; z: number; h: number; sp: number; u: number; lap: number;
  best?: number; variant?: number; y?: number;
}

interface Remote {
  group: THREE.Group;
  variant: number;
  laps: number[];
  best: number;
  target: THREE.Vector3;
  targetHeading: number;
  heading: number;
}

const SEND_HZ = 20;

/** Staggered grid behind the line, used until a racer sends a real pose. */
export function gridPoint(start: GridStart, slot: number): { x: number; z: number } {
  const fx = -Math.sin(start.heading), fz = -Math.cos(start.heading);
  const rx = Math.cos(start.heading), rz = -Math.sin(start.heading);
  const row = Math.floor(slot / 2);
  const side = slot % 2 === 0 ? -1 : 1;
  const back = 2.2 + row * 5.4;
  const lateral = side * 2.5;
  return {
    x: start.x - fx * back + rx * lateral,
    z: start.z - fz * back + rz * lateral,
  };
}

function nameTag(name: string): THREE.Sprite {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 24;
  const g = cv.getContext('2d')!;
  g.fillStyle = 'rgba(18,20,24,0.82)';
  g.fillRect(0, 0, 128, 24);
  g.fillStyle = '#f2eee1';
  g.fillRect(0, 21, 128, 2);
  g.font = 'bold 14px monospace';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(name.toUpperCase().slice(0, 12), 64, 11);
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex, transparent: true, depthWrite: false, toneMapped: false,
  }));
  sprite.scale.set(3.2, 0.6, 1);
  sprite.position.y = 1.55;
  return sprite;
}

export async function createRoom(map = 'coast'): Promise<string | null> {
  const r = await request<{ room: string }>('/api/rooms', 'POST', { map });
  return r.ok ? r.body?.room ?? null : null;
}

export class Net {
  room = '';
  map = 'coast';
  full = false;
  reconnecting = false;
  /** how many seats the room has, from the server: the title's ROOM row reads
      `count/cap` the way the CAR row reads `01/03` */
  cap = 0;
  onDisconnect?: () => void;
  private attempt = 0;
  private blink = false;
  id = '';
  connected = false;
  count = 0;
  place = 0;
  best: { name: string; ms: number } | null = null;
  topLap = 0;   // highest lap count anyone in the room has reached
  finished = false;
  winner: { id: string; name: string; ms: number } | null = null;
  lapsToFinish = 3;
  myBest = 0;
  myLap = 0;
  finalStandings: { name: string; best: number; lap: number }[] = [];
  /** transient "ACE JOINED" text; draw while `performance.now()/1000 < noticeUntil` */
  notice = '';
  noticeUntil = 0;
  onWelcome?: (slot: number) => void;
  onRoomChange?: () => void;
  racing = false;
  roomError = '';
  onFinish?: () => void;
  onLapAccepted?: (lap: { ms: number; pb: boolean; delta: number | null }) => void;
  onRematch?: () => void;
  onStart?: (ms: number) => void;
  /** the room moved to another circuit: rebuild on it */
  onMap?: (map: string) => void;
  private pendingStart: number | null = null;

  private ws: WebSocket | null = null;
  private scene: THREE.Scene | null = null;
  private start: GridStart = { x: 0, z: 0, heading: 0 };
  private remotes = new Map<string, Remote>();

  /** display name for a racer id */
  nameOf(id: string): string {
    return this.known.get(id) ?? 'RACER';
  }

  /** best lap per other racer, for the shared results board */
  peerLaps(): { id: string; best: number }[] {
    return [...this.remotes.entries()]
      .map(([id, r]) => ({ id, best: r.best || (r.laps.length ? Math.min(...r.laps) : 0) }))
      .filter((r) => r.best > 0);
  }

  /** where every other racer is drawn right now — the smoothed position, not
      the last packet, so the minimap markers and the local car-vs-car push
      both answer to the car you can actually see */
  remoteBodies(): { id: string; x: number; z: number }[] {
    const out: { id: string; x: number; z: number }[] = [];
    for (const [id, r] of this.remotes) out.push({ id, x: r.group.position.x, z: r.group.position.z });
    return out;
  }
  private known = new Map<string, string>();   // id -> name, for join/leave notices
  peerNames(): string[] {
    return [...this.known.values()];
  }
  private sendIn = 0;
  private retry: ReturnType<typeof setTimeout> | null = null;
  private closed = true;
  private wantStart = false;

  private inviting = false;

  connect(room: string, scene: THREE.Scene, start: GridStart, map = 'coast', invite = false) {
    this.room = room.toUpperCase();
    this.map = map;
    this.scene = scene;
    this.start = start;
    this.closed = false;
    this.inviting = invite;
    this.open();
  }

  private async open() {
    if (this.closed || !this.room) return;
    const attempt = ++this.attempt;
    const joined = await request<{ room: string; map: string; ticket: string; error?: string }>(
      '/api/rooms', 'POST', { room: this.room, map: this.map, ...(this.inviting && { invite: true }) },
    );
    if (this.closed || attempt !== this.attempt) return;
    if (!joined.ok || !joined.body?.ticket) {
      if (this.inviting) this.rejectInvite(joined.body?.error);
      else this.scheduleRetry();
      return;
    }
    if (this.inviting && this.onMap && joined.body.map !== this.map) {
      this.onMap(joined.body.map);
      return;
    }
    const wsPath = import.meta.env.MODE === 'gamepix' && import.meta.env.VITE_GAMEPIX_WS_URL;
    const url = new URL(wsPath || '/api/ws', API_BASE || location.origin);
    if (url.protocol === 'https:') url.protocol = 'wss:';
    if (url.protocol === 'http:') url.protocol = 'ws:';
    url.searchParams.set('room', this.room);
    // the circuit rides the upgrade as well as the create: a join that has to
    // open the room itself (a shared link taken with a cookie, no ticket) lands
    // on the link's track instead of the server's default one
    url.searchParams.set('map', this.map);
    url.searchParams.set('ticket', joined.body.ticket);
    let ws: WebSocket;
    try { ws = new WebSocket(url.toString()); } catch { this.scheduleRetry(); return; }
    this.ws = ws;

    ws.onopen = () => {
      this.sendIn = 0;
    };
    ws.onmessage = (ev) => {
      let msg: { t?: string } & Record<string, unknown>;
      try { msg = JSON.parse(String(ev.data)); } catch { return; }
      this.handle(msg);
      this.onRoomChange?.();
    };
    ws.onclose = (event) => {
      if (this.ws !== ws) return;
      this.full = event.code === 4005;
      this.connected = false;
      this.racing = false;
      this.id = '';
      this.count = 0;
      this.cap = 0;
      this.place = 0;
      this.finished = false;
      this.winner = null;
      this.myBest = 0;
      this.myLap = 0;
      this.finalStandings = [];
      this.notice = '';
      this.known.clear();
      this.clearRemotes();
      if (this.ws === ws) this.ws = null;
      this.onDisconnect?.();
      if (this.inviting) this.rejectInvite(event.reason);
      else if (!this.full) this.scheduleRetry();
    };
    ws.onerror = () => { /* close follows */ };
  }

  private rejectInvite(reason?: string) {
    this.roomError = reason === 'room_full' ? 'ROOM FULL'
      : reason === 'race_in_progress' ? 'RACE STARTED'
      : reason === 'room_gone' ? 'ROOM CLOSED' : 'JOIN FAILED';
  }

  private scheduleRetry() {
    if (this.closed || this.retry) return;
    this.reconnecting = true;
    this.retry = setTimeout(() => {
      this.retry = null;
      this.open();
    }, 1800);
  }

  private handle(msg: { t?: string } & Record<string, unknown>) {
    if (msg.t === 'welcome') {
      this.inviting = false;
      this.connected = true;
      this.full = false;
      this.reconnecting = false;
      this.map = String(msg.map || this.map);
      this.id = typeof msg.id === 'string' ? msg.id : '';
      this.count = Number(msg.count) || 1;
      this.cap = Number(msg.cap) || this.cap;
      this.racing = Boolean(msg.racing);
      this.myLap = 0;
      this.best = (msg.best as { name: string; ms: number } | null) ?? null;
      this.winner = (msg.winner as { id: string; name: string; ms: number } | null) ?? null;
      this.setFinished(Boolean(msg.finished));
      this.lapsToFinish = Number(msg.laps) || 3;
      // seed the roster so the first states frame does not announce everyone
      this.known.clear();
      const listed = Array.isArray(msg.racers) ? (msg.racers as NetState[]) : [];
      for (const r of listed) {
        if (r && typeof r.id === 'string' && r.id !== this.id) {
          this.known.set(r.id, String(r.name || 'RACER'));
        }
      }
      this.onWelcome?.(Number(msg.slot) || 0);
      if (msg.finished) {
        this.finalStandings = (Array.isArray(msg.standings) ? msg.standings as NetState[] : listed)
          .filter((r) => r && typeof r.id === 'string')
          .map((r) => ({ name: String(r.name || 'RACER'), best: Number(r.best) || 0, lap: Number(r.lap) || 0 }));
      }
      const wantedStart = this.wantStart;
      this.wantStart = false;
      const startIn = Number(msg.startIn) || 0;
      if (!this.finished) {
        if (startIn > 0) this.emitStart(startIn);
        else if (msg.racing) this.emitStart(0);
        else if (wantedStart) this.startRace();
      }
      return;
    }
    if (msg.t === 'states') {
      const list = Array.isArray(msg.racers) ? (msg.racers as NetState[]) : [];
      this.count = Number(msg.count) || list.length;
      this.cap = Number(msg.cap) || this.cap;
      this.racing = Boolean(msg.racing);
      this.topLap = list.reduce((m, r) => Math.max(m, Math.round(Number(r.lap) || 0)), 0);
      this.best = (msg.best as { name: string; ms: number } | null) ?? null;
      this.lapsToFinish = Number(msg.laps) || this.lapsToFinish;
      if (msg.winner) this.winner = msg.winner as { id: string; name: string; ms: number };
      this.setFinished(Boolean(msg.finished));
      const seen = new Set<string>();
      for (const r of list) {
        if (!r || typeof r.id !== 'string' || !Number.isFinite(r.x) || !Number.isFinite(r.z)) continue;
        seen.add(r.id);
        if (r.id === this.id) {
          this.place = Number(r.place) || 0;
          this.myBest = Number(r.best) || 0;
          this.myLap = Number(r.lap) || 0;
          continue;
        }
        const name = String(r.name || 'RACER');
        if (!this.known.has(r.id)) {
          this.announce(`${name} JOINED`);
        }
        this.known.set(r.id, name);
        this.upsert(r);
      }
      for (const id of [...this.remotes.keys()]) {
        if (!seen.has(id) && this.id) {
          this.known.delete(id);
          this.remove(id);
        }
      }
      return;
    }
    if (msg.t === 'left' && typeof msg.id === 'string') {
      this.count = Number(msg.count) || this.count;
      const name = this.known.get(msg.id)
        ?? (typeof msg.name === 'string' ? msg.name : '');
      if (name) this.announce(`${name} LEFT`);
      this.known.delete(msg.id);
      this.remove(msg.id);
      return;
    }
    if (msg.t === 'lap') {
      const id = String(msg.id);
      const peer = this.remotes.get(id);
      const name = this.known.get(id) ?? (typeof msg.name === 'string' ? msg.name : 'RACER');
      const ms = Number(msg.ms);
      if (id === this.id) this.myLap = Number(msg.lap) || this.myLap;
      if (msg.valid !== false) {
        if (id === this.id && msg.valid === true && Number.isFinite(ms)) {
          const previousBest = this.myBest;
          this.myBest = Number(msg.bestLap) || ms;
          this.onLapAccepted?.({
            ms,
            pb: previousBest === 0 || ms < previousBest,
            delta: previousBest > 0 ? ms - previousBest : null,
          });
        }
        if (peer && Number.isFinite(ms)) {
          peer.laps.push(ms);
          const best = Number(msg.bestLap) || ms;
          if (!peer.best || best < peer.best) peer.best = best;
        }
      } else {
        const reason = typeof msg.reason === 'string' ? msg.reason : 'invalid';
        if (reason === 'off_track') this.announce(`${name} LAP VOID — OFF TRACK`);
        else if (reason !== 'lap_order') this.announce(`${name} LAP VOID`);
      }
      this.best = (msg.best as { name: string; ms: number } | null) ?? null;
      return;
    }
    if (msg.t === 'start') {
      this.racing = true;
      this.wantStart = false;
      this.emitStart(Number(msg.ms) || 0);
      return;
    }
    if (msg.t === 'map' && typeof msg.map === 'string') {
      /* the room owns its circuit: the server says which one it moved to, and
         every client — the one that asked included — rebuilds on it */
      if (msg.map === this.map) return;
      this.map = msg.map;
      this.onMap?.(this.map);
      return;
    }
    if (msg.t === 'finish') {
      this.winner = (msg.winner as { id: string; name: string; ms: number } | null) ?? null;
      this.lapsToFinish = Number(msg.laps) || this.lapsToFinish;
      const rows = Array.isArray(msg.standings) ? (msg.standings as NetState[]) : [];
      this.finalStandings = rows
        .filter((r) => r && typeof r.id === 'string')
        .map((r) => ({ name: String(r.name || 'RACER'), best: Number(r.best) || 0, lap: Number(r.lap) || 0 }));
      this.setFinished(true);
      return;
    }
    if (msg.t === 'rematch') {
      this.lapsToFinish = Number(msg.laps) || this.lapsToFinish;
      this.winner = null;
      this.myBest = 0;
      this.myLap = 0;
      this.finalStandings = [];
      this.wantStart = false;
      for (const r of this.remotes.values()) { r.laps.length = 0; r.best = 0; }
      this.finished = false;
      this.onRematch?.();
      return;
    }
  }

  private setFinished(v: boolean) {
    if (v === this.finished) return;
    this.finished = v;
    if (v) this.onFinish?.();
  }

  private emitStart(ms: number) {
    if (this.onStart) this.onStart(ms);
    else this.pendingStart = ms;
  }

  /** A start that arrived before the game hooked its callback. */
  takeStart(): number | null {
    const ms = this.pendingStart;
    this.pendingStart = null;
    return ms;
  }

  private upsert(s: NetState) {
    if (!this.scene) return;
    let r = this.remotes.get(s.id);
    if (!r) {
      const group = new THREE.Group();
      const model = buildCarModel(s.variant ?? 0);
      model.rotation.y = Math.PI;   // built nose toward +Z
      group.add(model);
      group.add(nameTag(s.name || 'RACER'));
      group.name = 'remote-' + s.id;
      this.scene.add(group);
      r = {
        group, variant: s.variant ?? 0,
        target: new THREE.Vector3(s.x, s.y ?? 0, s.z),
        targetHeading: s.h,
        heading: s.h,
        laps: [],
        best: 0,
      };
      group.position.copy(r.target);
      group.rotation.y = s.h;
      this.remotes.set(s.id, r);
    }
    if (!r) return;
    if (r.variant !== (s.variant ?? 0)) {
      const old = r.group.children[0];
      this.dispose(old);
      r.group.remove(old);
      const model = buildCarModel(s.variant ?? 0);
      model.rotation.y = Math.PI;
      r.group.add(model);
      r.group.children.splice(r.group.children.indexOf(model), 1);
      r.group.children.unshift(model);
      r.variant = s.variant ?? 0;
    }
    r.target.set(s.x, s.y ?? 0, s.z);
    r.targetHeading = s.h;
    if (Number.isFinite(s.best) && Number(s.best) > 0) r.best = Number(s.best);
  }

  private dispose(object: THREE.Object3D) {
    object.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
      for (const mat of materials) {
        (mat as THREE.SpriteMaterial).map?.dispose();
        mat.dispose();
      }
    });
  }

  private remove(id: string) {
    const r = this.remotes.get(id);
    if (!r || !this.scene) return;
    this.scene.remove(r.group);
    this.dispose(r.group);
    this.remotes.delete(id);
  }

  private announce(text: string) {
    this.notice = text;
    this.noticeUntil = performance.now() / 1000 + 3;
  }

  private clearRemotes() {
    for (const id of [...this.remotes.keys()]) this.remove(id);
  }

  /** Ask the room to move to another circuit. Only a lobby act: mid-race the
      server refuses it, and the room answers every racer when it does move. */
  switchMap(map: string) {
    if (!this.connected || !this.ws) return;
    try { this.ws.send(JSON.stringify({ t: 'map', map })); } catch { /* dropped */ }
  }

  /** Ask the room to start the synchronized countdown. */
  startRace() {
    if (this.finished) { this.resetRace(); return; }
    this.wantStart = true;
    this.sendStart();
  }

  private sendStart() {
    if (!this.connected || !this.ws) return;
    try { this.ws.send(JSON.stringify({ t: 'start' })); } catch { /* dropped */ }
  }

  markBlink() { this.blink = true; }

  sendLap(ms: number, lap: number, clean: boolean) {
    if (!this.connected || !this.ws) return;
    try {
      this.ws.send(JSON.stringify({ t: 'lap', ms, lap, clean }));
    } catch { /* dropped */ }
  }

  /** Ask the server to restart the room (or just this car before a finish). */
  resetRace(toLobby = false) {
    if (!this.connected || !this.ws) return;
    try { this.ws.send(JSON.stringify({ t: 'reset', ...(toLobby && { lobby: true }) })); } catch { /* dropped */ }
  }

  /** Call every frame. `self` is null on the title screen (lobby only). */
  update(dt: number, self: NetSelf | null) {
    for (const r of this.remotes.values()) {
      const k = 1 - Math.exp(-dt * 11);
      r.group.position.x += (r.target.x - r.group.position.x) * k;
      r.group.position.y += (r.target.y - r.group.position.y) * k;
      r.group.position.z += (r.target.z - r.group.position.z) * k;
      let dh = r.targetHeading - r.heading;
      dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      r.heading += dh * k;
      r.group.rotation.y = r.heading;
    }

    if (!self || !this.connected || !this.ws) return;
    this.sendIn -= dt;
    if (this.sendIn > 0) return;
    this.sendIn = 1 / SEND_HZ;
    try {
      this.ws.send(JSON.stringify({
        t: 'state',
        x: self.x, z: self.z, h: self.heading,
        sp: self.speed, u: self.u, lap: self.lap,
        variant: self.variant, y: self.groundY, ...(this.blink ? { e: 'blink' } : {}),
      }));
      this.blink = false;
    } catch { /* socket closing */ }
  }

  disconnect() {
    this.closed = true;
    this.attempt++;
    this.wantStart = false;
    if (this.retry) { clearTimeout(this.retry); this.retry = null; }
    this.connected = false;
    this.reconnecting = false;
    this.id = '';
    this.count = 0;
    this.cap = 0;
    this.place = 0;
    this.finished = false;
    this.winner = null;
    this.myBest = 0;
    this.myLap = 0;
    this.finalStandings = [];
    this.notice = '';
    this.known.clear();
    this.clearRemotes();
    if (this.ws) {
      const ws = this.ws;
      this.ws = null;
      try { ws.close(); } catch { /* already closed */ }
    }
  }
}
