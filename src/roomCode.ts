/* The join-by-code field's own rules, kept away from the pixels so the menu and
   the server can be held to the same alphabet: a key that could never be part
   of a code never enters one, the field holds four places, and only a full code
   can be joined. */

/** the room's alphabet (server/rooms.mjs): no I, O, 0 or 1 */
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_LENGTH = 4;

/** the field after one keypress: alphabet characters fill the places, Backspace
    takes one back, everything else is left alone */
export function typeRoomCode(code: string, key: string): string {
  if (key === 'Backspace') return code.slice(0, -1);
  const ch = key.toUpperCase();
  if (ch.length !== 1 || !ROOM_CODE_ALPHABET.includes(ch) || code.length >= ROOM_CODE_LENGTH) return code;
  return code + ch;
}

/** a field that can be joined: exactly four of the room's own characters */
export function isRoomCode(code: string): boolean {
  return code.length === ROOM_CODE_LENGTH && [...code].every((ch) => ROOM_CODE_ALPHABET.includes(ch));
}

/** Hosting takes the same alphabet and the same four places as typed entry. */
export function makeRoomCode(): string {
  let code = '';
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += ROOM_CODE_ALPHABET[(Math.random() * ROOM_CODE_ALPHABET.length) | 0];
  }
  return code;
}
