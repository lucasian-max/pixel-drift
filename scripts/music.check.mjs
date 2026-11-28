#!/usr/bin/env node
// scripts/music.check.mjs — retired.
//
// The circuit music was cut from the game before it shipped: the owner listened
// and had it taken out, and no module in src/ played the tables. The data that
// used to live in src/music.ts (the per-circuit loop tables this file proved)
// is gone with it. This stub stays because `npm test` names this file in its
// node --test list; the line can drop it once package.json is free to change.
//
// The synth's own proof (graph shape, ramps, pitch ranges) still lives next
// door in scripts/audio.check.mjs, against a fake AudioContext.
