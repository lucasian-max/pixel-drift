#!/usr/bin/env node
// Room codes and invite links must resolve to the server's four-character alphabet.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH, isRoomCode, makeRoomCode, readRoomInvite, roomInviteUrl } from '../src/roomCode.ts';

const origin = 'https://drift.example';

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

test('code entry accepts exactly four characters with optional surrounding whitespace', () => {
  assert.equal(readRoomInvite(' ab3d ', origin), 'AB3D');
  assert.equal(readRoomInvite('AB3DX', origin), null);
  assert.equal(readRoomInvite('AB3', origin), null);
});

test('code entry rejects characters outside the server alphabet', () => {
  for (const ch of ['i', 'o', '0', '1', '!', ' ']) {
    assert.equal(readRoomInvite(`AB${ch}D`, origin), null, ch);
  }
});

test('only a full code is joinable', () => {
  assert.equal(isRoomCode('AB3D'), true);
  assert.equal(isRoomCode('AB3'), false);
  assert.equal(isRoomCode('AB3DX'), false);
  assert.equal(isRoomCode('AB1D'), false);
  assert.equal(isRoomCode(''), false);
});

test('same-origin invite links supply a room code, not a destination', () => {
  assert.equal(readRoomInvite(` ${origin}/?room=ab3d&map=alpine `, origin), 'AB3D');
  assert.equal(readRoomInvite(`${origin}/?room=AB1D`, origin), null);
  assert.equal(readRoomInvite(`${origin}/?map=alpine`, origin), null);
  assert.equal(readRoomInvite('https://another.example/?room=AB3D', origin), null);
  assert.equal(readRoomInvite('javascript:alert(1)?room=AB3D', origin), null);
});

test('a copied invite retains the game path and shares only the room and current track', () => {
  const page = new URL(`${origin}/game/?car=2&map=coast&room=AB3D&cover=1#preview`);
  const invite = roomInviteUrl(page, 'AB3D', 'alpine');
  assert.equal(invite.href, `${origin}/game/?room=AB3D&map=alpine`);
  assert.equal(readRoomInvite(invite.href, origin), 'AB3D');
  assert.equal(page.searchParams.get('map'), 'coast');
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
  assert.equal(readRoomInvite(hosted.toLowerCase(), origin), hosted);
  assert.equal(isRoomCode(hosted), true);
});
