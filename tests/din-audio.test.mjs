import { test } from "node:test";
import assert from "node:assert/strict";
import { gainsForSnr, rms, tripletSchedule, NOISE_TARGET_RMS } from "../src/audio/levels.js";

const db = (x) => 20 * Math.log10(x);

test("noise stays at a fixed level and speech moves to give the asked SNR", () => {
  for (const snr of [-20, -10, -5.6, 0, 6, 10]) {
    const { speechGain, noiseGain } = gainsForSnr(snr, 0.08, 0.2);
    assert.ok(Math.abs(noiseGain * 0.2 - NOISE_TARGET_RMS) < 1e-12);
    assert.ok(Math.abs(db((speechGain * 0.08) / NOISE_TARGET_RMS) - snr) < 1e-9, `snr ${snr}`);
  }
});

test("speech never clips at the easiest level used by the test (+10 dB)", () => {
  const { speechGain } = gainsForSnr(10, 0.1, 0.1);
  // typical speech peak is about 4x its RMS
  assert.ok(speechGain * 0.1 * 4 <= 1);
});

test("rms of a known signal", () => {
  assert.equal(rms(new Float32Array([0.5, -0.5, 0.5, -0.5])), 0.5);
  assert.equal(rms(new Float32Array([])), 0);
});

test("triplet schedule: 500 ms lead, 200 ms gaps, 500 ms tail", () => {
  const s = tripletSchedule([0.4, 0.5, 0.3]);
  assert.deepEqual(s.starts.map((x) => +x.toFixed(3)), [0.5, 1.1, 1.8]);
  assert.equal(+s.total.toFixed(3), 2.6);
});
