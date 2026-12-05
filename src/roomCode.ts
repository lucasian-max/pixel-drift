/** the room's alphabet (server/rooms.mjs): no I, O, 0 or 1 */
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_LENGTH = 4;

export function isRoomCode(code: string): boolean {
  return code.length === ROOM_CODE_LENGTH && [...code].every((ch) => ROOM_CODE_ALPHABET.includes(ch));
}

export function readRoomInvite(value: string, origin: string): string | null {
  const input = value.trim();
  const code = input.toUpperCase();
  if (isRoomCode(code)) return code;
  try {
    const url = new URL(input);
    if ((url.protocol !== 'https:' && url.protocol !== 'http:') || url.origin !== origin) return null;
    const invited = url.searchParams.get('room')?.toUpperCase() ?? '';
    return isRoomCode(invited) ? invited : null;
  } catch { return null; }
}

export function roomInviteUrl(page: URL, room: string, map: string): URL {
  const url = new URL(page);
  url.search = '';
  url.hash = '';
  url.searchParams.set('room', room);
  url.searchParams.set('map', map);
  return url;
}

export function makeRoomCode(): string {
  let code = '';
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += ROOM_CODE_ALPHABET[(Math.random() * ROOM_CODE_ALPHABET.length) | 0];
  }
  return code;
}
