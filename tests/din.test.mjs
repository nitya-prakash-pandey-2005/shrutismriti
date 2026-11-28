import { test } from "node:test";
import assert from "node:assert/strict";
import { makeTriplets, createDin, dinRefer, DIN_CUTOFF } from "../src/core/din.js";

// deterministic random numbers for repeatable tests
function seeded(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("triplets use three different digits from 1 to 9 with no neighbours like 3-4", () => {
  for (const seed of [1, 2, 3, 42]) {
    const ts = makeTriplets(24, seeded(seed));
    assert.equal(ts.length, 24);
    for (const t of ts) {
      assert.equal(t.length, 3);
      assert.equal(new Set(t).size, 3);
      for (const d of t) assert.ok(d >= 1 && d <= 9);
      assert.notEqual(Math.abs(t[0] - t[1]), 1);
      assert.notEqual(Math.abs(t[1] - t[2]), 1);
    }
  }
});

test("27 triplets use every digit exactly 3 times in each position", () => {
  const ts = makeTriplets(27, seeded(7));
  for (let p = 0; p < 3; p++) {
    for (let d = 1; d <= 9; d++) assert.equal(ts.filter((t) => t[p] === d).length, 3);
  }
});

test("staircase starts at 0 dB, uses 4 dB steps for 3 trials, then 2 dB", () => {
  const din = createDin();
  assert.equal(din.snr, 0);
  din.answer(true); din.answer(true); din.answer(true);
  assert.equal(din.snr, -12);
  din.answer(true);
  assert.equal(din.snr, -14);
  din.answer(false);
  assert.equal(din.snr, -12);
});

test("after 24 answers the test is done and SRT is the mean of trials 5 to 24", () => {
  const din = createDin();
  const pattern = [true, true, true, false, true, false, true, true, false, false, true, false, true, true, false, true, false, false, true, true, false, true, false, true];
  for (const c of pattern) din.answer(c);
  assert.equal(din.done, true);
  assert.equal(din.history.length, 24);
  const later = din.history.slice(4).map((h) => h.snr);
  const mean = later.reduce((a, b) => a + b, 0) / later.length;
  assert.equal(din.srt(), mean);
  din.answer(true);
  assert.equal(din.history.length, 24, "answers after the end are ignored");
});

test("SRT is null until the test is done", () => {
  const din = createDin();
  din.answer(true);
  assert.equal(din.srt(), null);
});

test("an elder who hears nothing is referred, and the level never runs away", () => {
  const din = createDin();
  for (let i = 0; i < 24; i++) din.answer(false);
  assert.ok(din.history.every((h) => h.snr <= 10));
  assert.equal(dinRefer(din.srt()), true);
});

test("referral cutoff is -5.6 dB (DIN-H)", () => {
  assert.equal(DIN_CUTOFF, -5.6);
  assert.equal(dinRefer(-5.5), true);
  assert.equal(dinRefer(-5.6), false);
  assert.equal(dinRefer(-11), false);
  assert.equal(dinRefer(null), false);
});

test("quick demo mode runs 8 rounds and averages rounds 5 to 8", () => {
  const din = createDin({ trials: 8 });
  [true, true, true, false, true, false, true, true].forEach((c) => din.answer(c));
  assert.equal(din.done, true);
  const later = din.history.slice(4).map((h) => h.snr);
  assert.equal(din.srt(), later.reduce((a, b) => a + b, 0) / later.length);
  assert.equal(din.trials, 8);
});
