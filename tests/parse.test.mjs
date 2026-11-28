import { test } from "node:test";
import assert from "node:assert/strict";
import { asciiDigits, parseDigits, matchWords } from "../src/core/parse.js";

const hiDigits = { "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "छह": 6, "सात": 7, "आठ": 8, "नौ": 9, ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhah: 6, chhe: 6, saat: 7, aath: 8, nau: 9 };
const knDigits = { "ಒಂದು": 1, "ಎರಡು": 2, "ಮೂರು": 3, "ನಾಲ್ಕು": 4, "ಐದು": 5, "ಆರು": 6, "ಏಳು": 7, "ಎಂಟು": 8, "ಒಂಬತ್ತು": 9, naalku: 4, elu: 7, eradu: 2 };
const hiList = [
  { id: "butter", forms: ["मक्खन", "makkhan"] },
  { id: "arm", forms: ["बाजू", "baaju"] },
  { id: "shore", forms: ["किनारा", "kinara"] },
  { id: "letter", forms: ["चिट्ठी", "chitthi"] },
  { id: "queen", forms: ["रानी", "rani"] },
  { id: "ticket", forms: ["टिकट", "ticket"] },
  { id: "grass", forms: ["घास", "ghaas"] },
  { id: "stone", forms: ["पत्थर", "patthar"] },
  { id: "book", forms: ["किताब", "kitaab"] },
  { id: "stick", forms: ["डन्डा", "डंडा", "danda"] },
];

test("asciiDigits converts numerals in Indic scripts", () => {
  assert.equal(asciiDigits("४७२"), "472");
  assert.equal(asciiDigits("೪೭೨"), "472");
  assert.equal(asciiDigits("௪௭௨"), "472");
});

test("parseDigits reads a Flow-style mixed sentence in spoken order", () => {
  assert.deepEqual(parseDigits("चार, 7 aur do", hiDigits), [4, 7, 2]);
});

test("parseDigits reads Kannada numerals", () => {
  assert.deepEqual(parseDigits("೪ ೭ ೨", knDigits), [4, 7, 2]);
});

test("parseDigits reads Kannada digit words and English words together", () => {
  assert.deepEqual(parseDigits("naalku, seven, ಎರಡು", knDigits), [4, 7, 2]);
});

test("parseDigits splits a run of numerals typed as one number", () => {
  assert.deepEqual(parseDigits("472.", hiDigits), [4, 7, 2]);
});

test("parseDigits accepts common English mishearings", () => {
  assert.deepEqual(parseDigits("for ate to", hiDigits), [4, 8, 2]);
});

test("parseDigits returns empty for silence or off-task speech", () => {
  assert.deepEqual(parseDigits("", hiDigits), []);
  assert.deepEqual(parseDigits("pata nahi", hiDigits), []);
  assert.deepEqual(parseDigits(undefined, hiDigits), []);
});

test("matchWords finds recalled words with punctuation and small inflections", () => {
  const got = matchWords("मक्खन, रानी… किताबे", hiList);
  assert.deepEqual([...got].sort(), ["book", "butter", "queen"]);
});

test("matchWords accepts romanised forms and counts each word once", () => {
  const got = matchWords("rani rani patthar", hiList);
  assert.deepEqual([...got].sort(), ["queen", "stone"]);
});

test("matchWords ignores words that are not on the list", () => {
  assert.equal(matchWords("chai", hiList).size, 0);
  assert.equal(matchWords("", hiList).size, 0);
});

test("matchWords does not fuzzy-match short words", () => {
  // "ram" is one edit from "rani"? no — but "ran" vs "rani" is one edit and both are short-ish (rani has 4 chars)
  const list = [{ id: "cat", forms: ["cat"] }];
  assert.equal(matchWords("bat", list).size, 0);
});

import { yesNo } from "../src/core/parse.js";
const YES = ["हाँ", "हां", "haan", "ji", "yes", "ठीक"];
const NO = ["ना", "नहीं", "nahi", "na", "no"];

test("yesNo hears yes and no in any script", () => {
  assert.equal(yesNo("हाँ जी", YES, NO), "yes");
  assert.equal(yesNo("Haan.", YES, NO), "yes");
  assert.equal(yesNo("नहीं", YES, NO), "no");
  assert.equal(yesNo("no no", YES, NO), "no");
});

test("yesNo: 'no' wins when both are said, nothing heard gives null", () => {
  assert.equal(yesNo("haan... nahi", YES, NO), "no");
  assert.equal(yesNo("pata nahi", YES, NO), null, "'don't know' is not a no");
  assert.equal(yesNo("मालूम नहीं", YES, NO), null);
  assert.equal(yesNo("nahin", YES, ["nahi"]), null, "yes/no words match exactly, never fuzzily");
  assert.equal(yesNo("", YES, NO), null);
});
