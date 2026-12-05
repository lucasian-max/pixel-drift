import { isRoomCode } from './roomCode';

type Invite = { room: string };
type GamePixRoom = { roomId: string; isJoinable: boolean; inviteParams: Invite };

export interface GamePixSdk {
  lifecycle: {
    loading(percent: number): void;
    loaded(): Promise<unknown>;
    gameStart(): void;
  };
  events: { on(event: 'pause' | 'resume', callback: () => void): void };
  multiplayer?: {
    readonly inviteParams: unknown;
    addJoinRoomListener(callback: (invite: unknown) => void): void;
    updateRoom(room: GamePixRoom): void;
    leftRoom(): void;
  };
}

export function inviteRoomCode(invite: unknown): string | null {
  if (typeof invite !== 'object' || !invite || !('room' in invite)) return null;
  return typeof invite.room === 'string' && isRoomCode(invite.room) ? invite.room : null;
}

export function createGamePixBridge(sdk: GamePixSdk) {
  let paused = false;
  let started = false;
  let room: GamePixRoom | undefined;
  const leaveRoom = () => {
    if (!room) return;
    room = undefined;
    sdk.multiplayer?.leftRoom();
  };
  return {
    get paused() { return paused; },
    get invite() { return sdk.multiplayer?.inviteParams; },
    loading: (percent: number) => sdk.lifecycle.loading(percent),
    async loaded() {
      sdk.lifecycle.loading(100);
      await sdk.lifecycle.loaded();
    },
    start() {
      if (started) return;
      started = true;
      sdk.lifecycle.gameStart();
    },
    onPauseChange(callback: (paused: boolean) => void) {
      const setPaused = (next: boolean) => {
        if (paused === next) return;
        paused = next;
        callback(next);
      };
      sdk.events.on('pause', () => setPaused(true));
      sdk.events.on('resume', () => setPaused(false));
    },
    onInvite: (callback: (invite: unknown) => void) => sdk.multiplayer?.addJoinRoomListener(callback),
    updateRoom(code: string, isJoinable: boolean) {
      if (room?.roomId === code && room.isJoinable === isJoinable) return;
      room = { roomId: code, isJoinable, inviteParams: { room: code } };
      sdk.multiplayer?.updateRoom(room);
    },
    leaveRoom,
  };
}
