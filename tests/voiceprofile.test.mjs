import { test } from "node:test";
import assert from "node:assert/strict";
import { voiceProfile, ADAPTED } from "../src/core/voiceprofile.js";

test("no hearing concern: the normal voice", () => {
  const v = voiceProfile({ answers: {} });
  assert.deepEqual(v, { adapted: false, rate: 1, gain: 1, textScale: 1, reason: null });
});

test("no session at all: the normal voice", () => {
  assert.equal(voiceProfile(null).adapted, false);
});

test("hearing check says refer: slower, louder, larger", () => {
  const v = voiceProfile({ answers: { din: { srt: -3.1, refer: true } } });
  assert.equal(v.adapted, true);
  assert.equal(v.reason, "hearing_refer");
  assert.equal(v.rate, ADAPTED.rate);
  assert.ok(v.rate < 1 && v.rate >= 0.8, "slower, but not so slow that words drag");
  assert.ok(v.gain > 1 && v.gain <= 2, "louder, within a safe boost");
  assert.ok(v.textScale > 1);
});

test("the referral is worked out from the threshold, not only the stored flag", () => {
  assert.equal(voiceProfile({ answers: { din: { srt: -3.1 } } }).reason, "hearing_refer");
  assert.equal(voiceProfile({ answers: { din: { srt: -11.2 } } }).adapted, false);
});

test("a skipped hearing check is not a hearing concern", () => {
  assert.equal(voiceProfile({ answers: { din: null } }).adapted, false);
});

test("the elder saying they have trouble hearing also adapts the voice", () => {
  const v = voiceProfile({ answers: { icope: { hearingSelf: true } } });
  assert.equal(v.adapted, true);
  assert.equal(v.reason, "hearing_self");
});

test("the helper can switch it on", () => {
  const v = voiceProfile({ voiceAdapt: true, answers: {} });
  assert.equal(v.adapted, true);
  assert.equal(v.reason, "helper");
});

test("the helper can switch it off, even after a referral", () => {
  const v = voiceProfile({ voiceAdapt: false, answers: { din: { srt: -2, refer: true } } });
  assert.deepEqual(v, { adapted: false, rate: 1, gain: 1, textScale: 1, reason: null });
});
