import { test } from "node:test";
import assert from "node:assert/strict";
import { parseHash } from "../src/lib/router.js";

test("a broken escape in a link never crashes the app", () => {
  const r = parseHash("#/setup?name=%E0%A4");
  assert.equal(r.path, "/setup");
  assert.deepEqual(r.parts, ["setup"]);
});

test("normal links parse into path, parts and query", () => {
  const r = parseHash("#/result/abc?x=1");
  assert.deepEqual(r.parts, ["result", "abc"]);
  assert.equal(r.query.x, "1");
  assert.equal(parseHash("").path, "/");
});
