import { test } from "node:test";
import assert from "node:assert/strict";
import { LANGS, FULL_PACKS, loadContent, REQUIRED_PROMPTS, WORD_IDS } from "../src/content/index.js";
import { ANIMALS, CLUSTERS } from "../src/content/animals.js";
import { parseDigits } from "../src/core/parse.js";

test("all 22 scheduled languages plus English are listed", () => {
  assert.equal(LANGS.length, 23);
  for (const l of LANGS) {
    assert.ok(l.code && l.name && l.native, `incomplete entry ${JSON.stringify(l)}`);
    assert.ok(["validated-source", "team-reviewed", "machine-draft", "fallback"].includes(l.review));
  }
});

for (const code of FULL_PACKS) {
  test(`${code} pack is complete`, () => {
    const p = loadContent(code);
    assert.deepEqual(p.wordList.map((w) => w.id), WORD_IDS);
    assert.equal(p.trialOrders.length, 3);
    for (const order of p.trialOrders) assert.deepEqual([...order].sort(), [...WORD_IDS].sort());
    assert.equal(p.altWordList.length, 10);
    assert.equal(p.altWordList.filter((w) => WORD_IDS.includes(w.id)).length, 0);
    for (const w of [...p.wordList, ...p.altWordList]) assert.ok(w.forms.length >= 1 && w.forms.every(Boolean), `${code} ${w.id}`);
    assert.deepEqual([...new Set(Object.values(p.digits))].sort(), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const k of REQUIRED_PROMPTS) assert.ok(typeof p.prompts[k] === "string" && p.prompts[k].length > 3, `${code} prompt ${k}`);
    assert.equal(p.gds5.length, 5);
    assert.equal(p.phq2.length, 2);
    assert.equal(p.csid.length, 6);
    assert.equal(p.icope.nutrition.length, 2);
    assert.equal(p.icope.vision.length, 2);
    assert.ok(p.yes.length && p.no.length);
    assert.ok(p.animals.length >= 120);
  });
}

test("Hindi uses the exact 10/66 word list and trial orders", () => {
  const p = loadContent("hi");
  const main = p.wordList.map((w) => w.forms[0]);
  assert.deepEqual(main, ["मक्खन", "बाजू", "किनारा", "चिट्ठी", "रानी", "टिकट", "घास", "पत्थर", "किताब", "डन्डा"]);
  const word = Object.fromEntries(p.wordList.map((w) => [w.id, w.forms[0]]));
  assert.equal(p.trialOrders[0].map((id) => word[id]).join(" "), "मक्खन बाजू किनारा चिट्ठी रानी डन्डा टिकट घास पत्थर किताब");
  assert.equal(p.trialOrders[1].map((id) => word[id]).join(" "), "टिकट किताब मक्खन किनारा पत्थर बाजू रानी चिट्ठी डन्डा घास");
  assert.equal(p.trialOrders[2].map((id) => word[id]).join(" "), "रानी घास बाजू किताब डन्डा किनारा मक्खन पत्थर टिकट चिट्ठी");
  assert.equal(p.review, "validated-source");
});

test("each full pack's digit words parse to the right digits", () => {
  for (const code of FULL_PACKS) {
    const p = loadContent(code);
    for (const [word, n] of Object.entries(p.digits)) assert.deepEqual(parseDigits(word, p.digits), [n], `${code} ${word}`);
  }
});

test("the shared animal lexicon is well formed", () => {
  assert.ok(ANIMALS.length >= 120);
  assert.equal(new Set(ANIMALS.map((a) => a.id)).size, ANIMALS.length, "duplicate ids");
  for (const a of ANIMALS) {
    assert.ok(CLUSTERS.includes(a.cluster), `${a.id} cluster ${a.cluster}`);
    assert.ok(a.forms.length >= 2, `${a.id} needs forms`);
  }
});

test("a language without its own pack falls back to a close one and says so", () => {
  const p = loadContent("mai");
  assert.equal(p.code, "mai");
  assert.equal(p.translatedFrom, "hi");
  assert.ok(p.prompts.consent.length > 3);
  const unknown = loadContent("xx");
  assert.equal(unknown.code, "en");
});


test("consent tells the truth: results stay on the phone, speech is turned into text by a service", () => {
  const en = loadContent("en").prompts.consent;
  assert.ok(!/voice stays/i.test(en), "must not claim the voice stays on the phone");
  assert.match(en, /results stay on this phone/i);
  assert.match(loadContent("hi").prompts.consent, /नतीजे/);
});
