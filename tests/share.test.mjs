import { test } from "node:test";
import assert from "node:assert/strict";
import { encodeResult, decodeResult, validResult } from "../src/core/share.js";

const sample = {
  v: 1, name: "Ramamma", age: 71, lang: "kn", colour: "amber", at: "2026-11-28T10:00:00.000Z",
  scores: { srt: -4.2, animals: 9, delayed: 4, trials: [4, 6, 7], gds5: 1 },
  icope: { hearing: { status: "care", reasons: ["din_refer"] } },
  routes: ["rvy", "vayvandana", "elderline"],
};

test("a result survives the trip through a share link", async () => {
  const s = await encodeResult(sample);
  assert.match(s, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(await decodeResult(s), sample);
});

test("the link is shorter than plain JSON", async () => {
  const s = await encodeResult(sample);
  assert.ok(s.length < JSON.stringify(sample).length);
});

test("garbage or truncated links decode to null, never throw", async () => {
  const s = await encodeResult(sample);
  assert.equal(await decodeResult("abc"), null);
  assert.equal(await decodeResult(s.slice(0, s.length - 9)), null);
  assert.equal(await decodeResult(""), null);
  assert.equal(await decodeResult(undefined), null);
});


test("a link that decodes but has the wrong shape is rejected or cleaned", () => {
  assert.equal(validResult({ ...sample, colour: "purple" }), null);
  assert.equal(validResult(null), null);
  const cleaned = validResult({ ...sample, scores: { ...sample.scores, srt: "x" }, routes: ["rvy", 5], name: 42 });
  assert.equal(cleaned.scores.srt, null);
  assert.deepEqual(cleaned.routes, ["rvy"]);
  assert.equal(cleaned.name, "");
  assert.deepEqual(validResult(sample).scores, sample.scores);
});
