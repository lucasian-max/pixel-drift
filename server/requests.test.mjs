// server/requests.test.mjs — the wishlist board: order, one vote per account,
// the toggle that takes a vote back, the rank-weighted vote the owner asked
// for, and the flag that switches the whole thing off. The case these encode:
// the owner turns the board on while his players are in the room, they write
// asks and vote each other up, the fast crowd speaks louder, and someone
// clicking twice must not count twice.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  Store, StoreError, emptyDb, FEATURES, FEATURES_DEFAULT_OFF,
  REQUEST_TEXT_MIN, REQUEST_TEXT_MAX, VOTE_WEIGHT_CAP,
  COMPETITION_END, VOTE_SLOTS, VOTE_RANK_GATE, competitionEnded,
} from './store.mjs';

/** A moment safely inside the competition. Every wishlist test freezes the
 *  store's clock here so the suite stays green after the real Monday 2pm —
 *  the deadline's own tests move the clock explicitly. */
const DURING = Date.parse('2026-11-27T00:00:00Z');
const AFTER = Date.parse(COMPETITION_END) + 60 * 1000;

/** A store on its own scratch db, so a test can reload it and see what landed.
 *  `reopen` gives the same frozen clock to a reloaded store. */
function tempStore() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sprite-requests-'));
  const file = path.join(dir, 'db.json');
  const store = new Store(file);
  store.now = () => DURING;
  return { file, store };
}
const reopen = (file) => {
  const store = new Store(file);
  store.now = () => DURING;
  return store;
};

const alice = { id: 'u-alice', username: 'alice' };
const bob = { id: 'u-bob', username: 'bob' };
const carol = { id: 'u-carol', username: 'carol' };
const dave = { id: 'u-dave', username: 'dave' };

/* ------------------------------------------------------------------ flag */

test('the wishlist ships off until the db says true', () => {
  assert.ok(FEATURES.includes('requests'));
  assert.ok(FEATURES_DEFAULT_OFF.includes('requests'));
  const { store } = tempStore();
  assert.equal(store.features().requests, false);
  // the same rule as botguard: only an explicit true opens it
  store.setFeature('requests', true);
  assert.equal(store.features().requests, true);
  store.setFeature('requests', false);
  assert.equal(store.features().requests, false);
  store.close();
});

test('an empty db carries an empty requests array', () => {
  assert.deepEqual(emptyDb().requests, []);
});

/* ------------------------------------------------------------- the board */

test('a new wish keeps its author, its clean text and no votes', () => {
  const { store } = tempStore();
  const made = store.addRequest(alice, '  drift   score\nboard  ');
  assert.equal(made.username, 'alice');
  assert.equal(made.text, 'drift score board');   // whitespace collapsed, trimmed
  assert.deepEqual(made.votes, []);
  assert.ok(made.id && made.at);
  const [only] = store.listRequests();
  assert.equal(only.id, made.id);
  assert.equal(only.userId, alice.id);
  store.close();
});

test('text shorter than 2 or longer than 80 characters is refused', () => {
  const { store } = tempStore();
  for (const bad of ['', '   ', 'a', 'a'.repeat(REQUEST_TEXT_MAX + 1), null, 42, ['hi']]) {
    assert.throws(
      () => store.addRequest(alice, bad),
      (err) => err instanceof StoreError && err.status === 400 && err.code === 'invalid_text',
      JSON.stringify(bad),
    );
  }
  assert.equal(store.listRequests().length, 0);
  // exactly at both ends is fine: the limits are a row, not a paragraph
  // (one wish each, so the second row is a second author)
  store.addRequest(alice, 'ok');
  store.addRequest(bob, 'b'.repeat(REQUEST_TEXT_MAX));
  assert.equal(store.listRequests().length, 2);
  assert.equal(store.listRequests().find((r) => r.text.length === 2).text, 'ok');
  store.close();
});

test('the board sorts by votes first, then newest first', () => {
  const { store } = tempStore();
  // voters need a top-10 time under the competition's gate
  store.submitTime(alice, 10_000, 'coast');
  store.submitTime(bob, 9_000, 'coast');
  const older = store.addRequest(alice, 'older two-vote ask');
  const newer = store.addRequest(bob, 'newer one-vote ask');
  const quiet = store.addRequest(carol, 'nobody voted for this');
  store.voteRequest(alice, older.id);
  store.voteRequest(bob, older.id);
  store.voteRequest(alice, newer.id);
  assert.deepEqual(
    store.listRequests().map((r) => r.text),
    ['older two-vote ask', 'newer one-vote ask', 'nobody voted for this'],
  );
  // a tie falls back to the newest wish
  const tie = store.addRequest(dave, 'tied, and newer than the quiet one');
  const order = store.listRequests().map((r) => r.text);
  assert.equal(order[1], 'newer one-vote ask');
  assert.ok(order.indexOf(tie.text) < order.indexOf(quiet.text));
  store.close();
});

test('two wishes written in the same millisecond still have one order', () => {
  // a busy board can hand out the same `at` twice; write order is the tiebreak,
  // so the list never shuffles between two reads of the same db
  const { store } = tempStore();
  store.addRequest(alice, 'written first');
  store.addRequest(bob, 'written second');
  for (const r of store.db.requests) r.at = '2026-11-28T00:00:00.000Z';
  assert.deepEqual(
    store.listRequests().map((r) => r.text),
    ['written second', 'written first'],
  );
  store.close();
});

/* ------------------------------------------------------------------ votes */

test('a vote lands once per account and the second click takes it back', () => {
  const { store } = tempStore();
  // the competition's gate: both voters hold a top-10 time, and carol leads
  // the map, so the weights below are the F1 points each rank earns —
  // alice is 2nd (3x) and bob 3rd (2x)
  store.submitTime(carol, 9_000, 'coast');
  store.submitTime(alice, 10_000, 'coast');
  store.submitTime(bob, 11_000, 'coast');
  const req = store.addRequest(alice, 'a wish');
  assert.deepEqual(store.voteRequest(alice, req.id), { id: req.id, votes: 3, voted: true });
  // same account again: this is a toggle, not a second vote
  assert.deepEqual(store.voteRequest(alice, req.id), { id: req.id, votes: 0, voted: false });
  // a different account is a different vote
  assert.deepEqual(store.voteRequest(bob, req.id), { id: req.id, votes: 2, voted: true });
  assert.deepEqual(store.voteRequest(alice, req.id), { id: req.id, votes: 5, voted: true });
  // the stored vote is an entry now: who, and the weight the server gave it
  assert.deepEqual(store.listRequests()[0].votes, [
    { userId: bob.id, weight: 2 },
    { userId: alice.id, weight: 3 },
  ]);
  store.close();
});

test('voting for a request that is not there is a 404', () => {
  const { store } = tempStore();
  store.addRequest(alice, 'a wish');
  for (const bad of ['nope', '', undefined, 7]) {
    assert.throws(
      () => store.voteRequest(alice, bad),
      (err) => err instanceof StoreError && err.status === 404 && err.code === 'not_found',
      String(bad),
    );
  }
  store.close();
});

/* --------------------------------------------------------------- on disk */

test('wishes and votes survive a reload of the db', () => {
  const { file, store } = tempStore();
  store.submitTime(carol, 9_000, 'coast');  // carol leads the map
  store.submitTime(alice, 10_000, 'coast');
  store.submitTime(bob, 11_000, 'coast');  // the voter is 3rd on the map: 2 points
  const req = store.addRequest(alice, 'keep me');
  store.voteRequest(bob, req.id);
  store.flush();
  const reloaded = reopen(file);
  const [row] = reloaded.listRequests();
  assert.equal(row.text, 'keep me');
  assert.deepEqual(row.votes, [{ userId: bob.id, weight: 2 }]);
  // the toggle still knows this account already voted
  assert.deepEqual(reloaded.voteRequest(bob, req.id), { id: req.id, votes: 0, voted: false });
  store.close();
  reloaded.close();
});

/* ---------------------------------------------------- weighted votes */

/** A store with seeded drivers so the weight matrix has real leaderboards to
 *  read: `alice` stands rank 1 on one map, `bob` rank 1 on two, `carol` and
 *  `dave` rank 2 on theirs. Weights come from the stored best times, never
 *  from a claim. */
function weightedStore() {
  const { store } = tempStore();
  store.submitTime(alice, 10_000, 'coast');               // alice: rank 1 on coast only
  store.submitTime(bob, 8_000, 'alpine');                 // bob: rank 1 on alpine + sakura
  store.submitTime(bob, 9_000, 'sakura');
  store.submitTime(carol, 30_000, 'coast');              // carol: rank 2 on coast
  store.submitTime(dave, 30_000, 'sakura');               // dave: rank 2 on sakura
  return { store, carol, dave };
}

test('vote weight is the sum of F1 rank points: 1st 4, 2nd 3, 3rd 2, everything else 1', () => {
  const { store, carol, dave } = weightedStore();
  assert.equal(store.rankPoints(alice.id), 4);  // one map led
  assert.equal(store.rankPoints(bob.id), 8);    // two maps led
  assert.equal(store.voteWeight(alice.id), 4);   // 4
  assert.equal(store.voteWeight(bob.id), 8);     // 4 + 4
  assert.equal(store.voteWeight(carol.id), 3);   // rank 2 somewhere: 3
  assert.equal(store.voteWeight(dave.id), 3);   // same, another map
  assert.equal(store.voteWeight('u-nobody'), 0); // never drove: nothing to sum
  store.close();
});

test('a weighted vote lands as its full weight and the toggle takes all of it back', () => {
  const { store, carol } = weightedStore();
  const req = store.addRequest(alice, 'weighted wish');
  store.voteRequest(carol, req.id);                        // 3x
  assert.deepEqual(store.voteRequest(alice, req.id), { id: req.id, votes: 7, voted: true });   // +4
  assert.deepEqual(store.voteRequest(bob, req.id), { id: req.id, votes: 15, voted: true });   // +8
  // second click on the same account: the toggle takes the whole weight out
  assert.deepEqual(store.voteRequest(bob, req.id), { id: req.id, votes: 7, voted: false });    // -8
  assert.deepEqual(store.voteRequest(alice, req.id), { id: req.id, votes: 3, voted: false });  // -4
  // and puts the whole weight back in again
  assert.deepEqual(store.voteRequest(alice, req.id), { id: req.id, votes: 7, voted: true });
  store.close();
});

test('the board sorts and sums by weighted votes', () => {
  const { store, carol } = weightedStore();
  const plain = store.addRequest(alice, 'plain wish');
  const heavy = store.addRequest(bob, 'heavy wish');
  store.voteRequest(carol, plain.id);              // 3
  store.voteRequest(bob, heavy.id);                // 8
  assert.deepEqual(store.listRequests().map((r) => r.text), ['heavy wish', 'plain wish']);
  // the entries keep who voted with what, the API sums them for the rows
  const [top] = store.listRequests();
  assert.deepEqual(top.votes, [{ userId: bob.id, weight: 8 }]);
  store.close();
});

test('weight is recomputed at vote time: a rank lost after voting does not rewrite the vote', () => {
  const { store } = weightedStore();
  const req = store.addRequest(bob, 'rank moves wish');
  // alice leads the coast at 10s: her vote lands as 4x
  assert.deepEqual(store.voteRequest(alice, req.id), { id: req.id, votes: 4, voted: true });
  // then dave takes the coast off her — the vote already cast keeps its 4
  store.submitTime({ id: 'u-dave', username: 'dave' }, 5_000, 'coast');
  assert.equal(store.voteWeight(alice.id), 3);    // rank 2 now
  assert.deepEqual(store.listRequests()[0].votes, [{ userId: alice.id, weight: 4 }]);
  // the toggle still takes the full 4 out, and the next vote lands as 3
  assert.deepEqual(store.voteRequest(alice, req.id), { id: req.id, votes: 0, voted: false });
  assert.deepEqual(store.voteRequest(alice, req.id), { id: req.id, votes: 3, voted: true });
  store.close();
});

test('leading every map caps the weight at 20, and a sixth map does not lift it', () => {
  const { store, carol } = weightedStore();
  const everyone = { id: 'u-everyone', username: 'everyone' };
  for (const map of ['coast', 'alpine', 'sakura', 'mesa', 'interlagos']) {
    store.submitTime(everyone, 1_000, map);
  }
  assert.equal(store.rankPoints(everyone.id), 20);   // 4 points x five maps
  assert.equal(store.voteWeight(everyone.id), VOTE_WEIGHT_CAP);   // the all-gold cap
  // a sixth map some day: the cap is a rule, not an observation
  store.submitTime(everyone, 1_000, 'night');
  assert.equal(store.voteWeight(everyone.id), VOTE_WEIGHT_CAP);
  const req = store.addRequest(carol, 'cap wish');
  assert.deepEqual(store.voteRequest(everyone, req.id), { id: req.id, votes: VOTE_WEIGHT_CAP, voted: true });
  store.close();
});

test('an api layer weight above the cap is clamped, and a bad one falls back to the leaderboard', () => {
  const { store } = weightedStore();
  const req = store.addRequest(alice, 'clamp wish');
  // the api passes its own math; nonsense from a caller can only shrink to it
  assert.equal(store.voteRequest(alice, req.id, 999).votes, VOTE_WEIGHT_CAP);
  assert.equal(store.voteRequest(alice, req.id).votes, 0);   // toggle off
  assert.equal(store.voteRequest(alice, req.id, 0).votes, 4);  // 0 is not a weight: leaderboard
  store.close();
});

/* ------------------------------------------------------ one-time card */

test('the requests card is once per account: seen is flagged on the user and saved', () => {
  const { file, store } = tempStore();
  const user = store.signup('alice', 'password123');   // a real account, as the flag lives on it
  assert.equal(store.hasRequestsSeen(user.id), false);
  store.markRequestsSeen(user.id);
  assert.equal(store.hasRequestsSeen(user.id), true);
  store.markRequestsSeen(user.id);            // dismissing twice is the normal case
  assert.equal(store.hasRequestsSeen(user.id), true);
  assert.equal(store.hasRequestsSeen('u-nobody'), false);    // another account: not seen
  store.flush();
  assert.equal(new Store(file).hasRequestsSeen(user.id), true); // survives a reload
  store.close();
});

/* --------------------------------------------------------------- on disk */

test('a db from before the rank system keeps its votes at weight 1', () => {
  const { file, store } = tempStore();
  const req = store.addRequest(alice, 'old-style wish');
  // hand-write the pre-rank shape: votes were bare account ids
  store.db.requests[0].votes = [bob.id, alice.id];
  store.flush();
  const reloaded = reopen(file);
  const [row] = reloaded.listRequests();
  assert.deepEqual(row.votes, [
    { userId: bob.id, weight: 1 },
    { userId: alice.id, weight: 1 },
  ]);
  // and the toggle takes exactly one of them back
  assert.deepEqual(reloaded.voteRequest(alice, req.id), { id: req.id, votes: 1, voted: false });
  store.close();
  reloaded.close();
});

/* ------------------------------------------- the feature competition ---
   The owner's announcement is the spec: one wish each, three votes each, a
   top-10 time on some map to vote at all, and a hard stop on Monday 2pm
   AEDT. These pin each rule to a behaviour, including the boundary (rank 10
   in, rank 11 out) and the freeze (read-only once the deadline passes). */

test('one feature request per account: the second is refused, other accounts write on', () => {
  const { store } = tempStore();
  store.addRequest(alice, 'my one wish');
  assert.throws(
    () => store.addRequest(alice, 'my second wish'),
    (err) => err instanceof StoreError && err.status === 409 && err.code === 'one_request_per_user',
  );
  store.addRequest(bob, "bob's own wish");
  assert.equal(store.listRequests().length, 2);
  store.close();
});

test('the vote cap: three active votes, the fourth refused, un-voting frees the slot', () => {
  const { store } = tempStore();
  assert.equal(VOTE_SLOTS, 3);
  store.submitTime(alice, 10_000, 'coast');      // alice leads the only map: 4x
  const r1 = store.addRequest(bob, 'wish one');
  const r2 = store.addRequest(carol, 'wish two');
  const r3 = store.addRequest(dave, 'wish three');
  const r4 = store.addRequest({ id: 'u-erin', username: 'erin' }, 'wish four');
  store.voteRequest(alice, r1.id);
  store.voteRequest(alice, r2.id);
  store.voteRequest(alice, r3.id);
  assert.throws(
    () => store.voteRequest(alice, r4.id),
    (err) => err instanceof StoreError && err.status === 409 && err.code === 'vote_limit',
  );
  // taking one back frees the slot for the fourth
  assert.deepEqual(store.voteRequest(alice, r2.id), { id: r2.id, votes: 0, voted: false });
  assert.deepEqual(store.voteRequest(alice, r4.id), { id: r4.id, votes: 4, voted: true });
  store.close();
});

test('the rank gate: rank 10 on a map can vote, rank 11 cannot, rank 11 can still write', () => {
  const { store } = tempStore();
  assert.equal(VOTE_RANK_GATE, 10);
  for (let i = 0; i < 9; i++) {
    store.submitTime({ id: `u-fast${i}`, username: `fast${i}` }, 10_000 + i * 100, 'coast');
  }
  const tenth = { id: 'u-tenth', username: 'tenth' };
  const eleventh = { id: 'u-eleventh', username: 'eleventh' };
  store.submitTime(tenth, 10_850, 'coast');      // 9 faster rows: rank 10 exactly
  store.submitTime(eleventh, 10_900, 'coast');  // 10 faster rows: rank 11
  assert.equal(store.bestRankOf(tenth.id), 10);
  assert.equal(store.bestRankOf(eleventh.id), 11);
  assert.equal(store.voteEligible(tenth.id), true);
  assert.equal(store.voteEligible(eleventh.id), false);
  const req = store.addRequest(bob, 'a wish to vote on');
  // rank 10 votes — a top-10 rank outside the podium pays exactly its 1 point
  assert.deepEqual(store.voteRequest(tenth, req.id), { id: req.id, votes: 1, voted: true });
  assert.equal(store.voteWeight(tenth.id), 1);
  // rank 11 pays nothing: beyond the gate a map adds 0, and voting is refused
  assert.equal(store.rankPoints(eleventh.id), 0);
  // rank 11 is told the rule instead of being surprised by it
  assert.throws(
    () => store.voteRequest(eleventh, req.id),
    (err) => err instanceof StoreError && err.status === 403 && err.code === 'not_ranked',
  );
  // but submitting a wish stays open to any signed-in player
  store.addRequest(eleventh, 'rank 11 can still ask');
  assert.equal(store.listRequests().length, 2);
  store.close();
});

test('the deadline: after Monday 2pm AEDT no new wishes and no new votes, the board stays', () => {
  const { store } = tempStore();
  assert.equal(competitionEnded(DURING), false);
  assert.equal(competitionEnded(AFTER), true);
  store.submitTime(alice, 10_000, 'coast');   // alice is top-10: eligible
  store.submitTime(bob, 8_000, 'coast');       // bob leads the coast: 4x
  const req = store.addRequest(alice, 'a wish before the end');
  assert.deepEqual(store.voteRequest(bob, req.id), { id: req.id, votes: 4, voted: true });
  // the clock moves past the deadline
  store.now = () => AFTER;
  // a new wish is refused — even a first one from a new account
  assert.throws(
    () => store.addRequest(carol, 'a late wish'),
    (err) => err instanceof StoreError && err.status === 403 && err.code === 'competition_ended',
  );
  // a new vote is refused, and so is taking one back: what was counted stays
  assert.throws(
    () => store.voteRequest(bob, req.id),
    (err) => err instanceof StoreError && err.status === 403 && err.code === 'competition_ended',
  );
  // the board itself is still readable, votes and all
  const [row] = store.listRequests();
  assert.equal(row.text, 'a wish before the end');
  assert.deepEqual(row.votes, [{ userId: bob.id, weight: 4 }]);
  store.close();
});
