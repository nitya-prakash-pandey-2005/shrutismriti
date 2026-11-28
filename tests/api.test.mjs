import { test } from "node:test";
import assert from "node:assert/strict";

for (const k of ["SARVAM_API_KEY", "GROQ_API_KEY", "GEMINI_API_KEY", "WISPR_API_KEY"]) delete process.env[k];
const { health, stt, animalMap } = await import("../server/handlers.js");

test("health works with no keys and says which features are off", async () => {
  const r = await health();
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
  assert.equal(r.json.stt, false);
  assert.equal(r.json.llm, false);
  assert.equal(r.json.wispr, false);
});

test("speech-to-text without a key answers 503 'key not set'", async () => {
  const r = await stt({ body: Buffer.from([1, 2, 3]), mime: "audio/webm", lang: "hi-IN" });
  assert.equal(r.status, 503);
  assert.equal(r.json.error, "key not set");
});

test("animal helper without a key returns an empty map", async () => {
  const r = await animalMap({ words: ["oontu"], lang: "kn" });
  assert.equal(r.status, 200);
  assert.deepEqual(r.json.map, {});
});

test("animal helper refuses long lists and long words (it only ever sees single words)", async () => {
  assert.equal((await animalMap({ words: Array(25).fill("x") })).status, 400);
  assert.equal((await animalMap({ words: ["x".repeat(30)] })).status, 400);
  assert.equal((await animalMap({ words: "dog" })).status, 400);
});


test("animal helper accepts single words only, never phrases", async () => {
  assert.equal((await animalMap({ words: ["mera beta Ramesh"] })).status, 400);
  assert.equal((await animalMap({ words: ["naayi"] })).status, 200);
});

test("the word helper never uses Gemini's free tier (its terms forbid health data)", async () => {
  process.env.GEMINI_API_KEY = "test-only";
  try { assert.equal((await health()).json.llm, false); } finally { delete process.env.GEMINI_API_KEY; }
});

test("audio types are cleaned for Sarvam (it rejects codec parameters)", async () => {
  const { cleanMime } = await import("../server/handlers.js");
  assert.equal(cleanMime("audio/webm;codecs=opus"), "audio/webm");
  assert.equal(cleanMime("audio/mp4; codecs=mp4a.40.2"), "audio/mp4");
  assert.equal(cleanMime(""), "audio/webm");
  assert.equal(cleanMime(undefined), "audio/webm");
});
