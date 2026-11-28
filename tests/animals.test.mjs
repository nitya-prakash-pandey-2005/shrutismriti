import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreAnimals } from "../src/core/animals.js";

const lex = [
  { id: "dog", cluster: "pets", forms: ["dog", "kutta", "कुत्ता", "naayi", "ನಾಯಿ"] },
  { id: "cow", cluster: "farm", forms: ["cow", "gaay", "गाय", "hasu", "ಹಸು"] },
  { id: "elephant", cluster: "wild", forms: ["elephant", "haathi", "हाथी", "aane", "ಆನೆ"] },
  { id: "tiger", cluster: "wild", forms: ["tiger", "sher", "शेर", "huli", "ಹುಲಿ"] },
  { id: "parrot", cluster: "birds", forms: ["parrot", "tota", "तोता", "gili", "ಗಿಳಿ"] },
  { id: "bird", cluster: "birds", forms: ["bird", "pakshi", "पक्षी", "chidiya", "चिड़िया"] },
  { id: "sea_horse", cluster: "water", forms: ["sea horse"] },
];

test("cross-language names for the same animal count once and are reported as merged", () => {
  const r = scoreAnimals("kutta, dog, naayi, गाय, cow, chai, kutta", lex);
  assert.deepEqual(r.unique, ["dog", "cow"]);
  assert.equal(r.count, 2);
  assert.equal(r.merged, 3); // dog, naayi, cow were translations
  assert.equal(r.repeats, 1); // kutta said twice
  assert.deepEqual(r.intrusions, ["chai"]);
});

test("switches count changes between animal groups", () => {
  const r = scoreAnimals("kutta gaay haathi sher tota", lex);
  assert.deepEqual(r.unique, ["dog", "cow", "elephant", "tiger", "parrot"]);
  assert.equal(r.switches, 3); // pets→farm→wild(→wild)→birds
});

test("a general word like bird counts once, alongside specific birds", () => {
  const r = scoreAnimals("pakshi tota pakshi", lex);
  assert.deepEqual(r.unique, ["bird", "parrot"]);
  assert.equal(r.repeats, 1);
});

test("two-word animal names are recognised", () => {
  assert.deepEqual(scoreAnimals("sea horse", lex).unique, ["sea_horse"]);
});

test("filler words are not counted as intrusions", () => {
  const r = scoreAnimals("aur phir hmm haathi and um", lex);
  assert.deepEqual(r.unique, ["elephant"]);
  assert.deepEqual(r.intrusions, []);
});

test("unknown words mapped by the optional helper are counted", () => {
  const r = scoreAnimals("haathi oontu", lex, { oontu: "camel" });
  assert.deepEqual(r.unique, ["elephant", "camel"]);
});

test("silence scores zero without errors", () => {
  const r = scoreAnimals("", lex);
  assert.equal(r.count, 0);
  assert.equal(r.switches, 0);
  assert.deepEqual(r.intrusions, []);
});

test("an exact name wins over a near match of another animal (haans = duck, not hans = swan)", () => {
  const lx = [
    { id: "swan", cluster: "birds", forms: ["swan", "hans"] },
    { id: "duck", cluster: "birds", forms: ["duck", "haans"] },
  ];
  assert.deepEqual(scoreAnimals("haans", lx).unique, ["duck"]);
  assert.deepEqual(scoreAnimals("hans", lx).unique, ["swan"]);
});

test("firstSaid keeps the word the elder actually used for each animal", () => {
  const r = scoreAnimals("kutta dog gaay", lex);
  assert.equal(r.firstSaid.dog, "kutta");
  assert.equal(r.firstSaid.cow, "gaay");
});
