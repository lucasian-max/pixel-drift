#!/usr/bin/env node
// scripts/room-code.check.mjs — the join-by-code field's rules, read straight
// from src/roomCode.ts and held to the server's own alphabet. A key that could
// never be part of a code must never enter one, the field holds four places, and
// only a full code is joinable. Fails CI if the entry drifts from the room.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH, typeRoomCode, isRoomCode, makeRoomCode } from '../src/roomCode.ts';

test('the entry alphabet is the room alphabet, character for character', () => {
  assert.match(ROOM_CODE_ALPHABET, /^[A-HJ-NP-Z2-9]+$/);
  for (const ch of 'IO01') assert.equal(ROOM_CODE_ALPHABET.includes(ch), false, ch);
  assert.equal(ROOM_CODE_LENGTH, 4);
  // the server's regex and its code generator are the same alphabet
  const server = fs.readFileSync(new URL('../server/rooms.mjs', import.meta.url), 'utf8');
  assert.match(server, /export const ROOM_CODE_RE = \/\^\[A-HJ-NP-Z2-9\]\{4\}\$\//);
  const generated = server.match(/const ALPHABET = '([^']+)'/)?.[1] ?? '';
  assert.deepEqual([...generated].sort(), [...ROOM_CODE_ALPHABET].sort());
});

test('a field fills four places and takes nothing beyond them', () => {
  assert.equal(typeRoomCode('', 'a'), 'A');
  assert.equal(typeRoomCode('A', 'b'), 'AB');
  assert.equal(typeRoomCode('AB', '3'), 'AB3');
  assert.equal(typeRoomCode('AB3', 'd'), 'AB3D');
  assert.equal(typeRoomCode('AB3D', 'x'), 'AB3D');
});

test('keys that cannot be in a code are never taken', () => {
  for (const key of ['i', 'o', '0', '1', '!', 'Shift', 'Dead', 'Space', 'ArrowLeft']) {
    assert.equal(typeRoomCode('AB', key), 'AB', key);
  }
});

test('backspace takes one place back, and only a full code is joinable', () => {
  assert.equal(typeRoomCode('AB3D', 'Backspace'), 'AB3');
  assert.equal(typeRoomCode('', 'Backspace'), '');
  assert.equal(isRoomCode('AB3D'), true);
  assert.equal(isRoomCode('AB3'), false);
  assert.equal(isRoomCode('AB3DX'), false);
  assert.equal(isRoomCode('AB1D'), false);
  assert.equal(isRoomCode(''), false);
});


test('hosting fills the same four places, including both ends of the alphabet', (t) => {
  for (let i = 0; i < ROOM_CODE_ALPHABET.length; i++) {
    t.mock.method(Math, 'random', () => (i + 0.5) / ROOM_CODE_ALPHABET.length);
    const code = makeRoomCode();
    assert.equal(code, ROOM_CODE_ALPHABET[i].repeat(ROOM_CODE_LENGTH));
    assert.equal(isRoomCode(code), true);
    t.mock.restoreAll();
  }
  t.mock.method(Math, 'random', () => 0);
  assert.equal(makeRoomCode(), 'AAAA');
  t.mock.restoreAll();
  t.mock.method(Math, 'random', () => 1 - Number.EPSILON);
  assert.equal(makeRoomCode(), '9999');
});


test('hosting samples each place separately and its code can be typed back', (t) => {
  const wanted = 'AZ29';
  let place = 0;
  t.mock.method(Math, 'random', () =>
    (ROOM_CODE_ALPHABET.indexOf(wanted[place++]) + 0.5) / ROOM_CODE_ALPHABET.length);
  const hosted = makeRoomCode();
  assert.equal(hosted, wanted);
  assert.equal([...hosted.toLowerCase()].reduce(typeRoomCode, ''), hosted);
  assert.equal(isRoomCode(hosted), true);
});
