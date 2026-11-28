import { test } from "node:test";
import assert from "node:assert/strict";
import { memoryConcerns, overall, icopeCard, dropFromLast } from "../src/core/scoring.js";

test("animal concern thresholds follow schooling band", () => {
  assert.deepEqual(memoryConcerns({ band: "none", animals: 7, delayed: 6 }), ["animals_low"]);
  assert.deepEqual(memoryConcerns({ band: "none", animals: 8, delayed: 6 }), []);
  assert.deepEqual(memoryConcerns({ band: "1-5", animals: 8, delayed: 6 }), ["animals_low"]);
  assert.deepEqual(memoryConcerns({ band: "6+", animals: 10, delayed: 6 }), ["animals_low"]);
  assert.deepEqual(memoryConcerns({ band: "6+", animals: 11, delayed: 6 }), []);
});

test("delayed recall thresholds follow schooling band", () => {
  assert.deepEqual(memoryConcerns({ band: "none", animals: 12, delayed: 2 }), ["recall_low"]);
  assert.deepEqual(memoryConcerns({ band: "none", animals: 12, delayed: 3 }), []);
  assert.deepEqual(memoryConcerns({ band: "6+", animals: 12, delayed: 3 }), ["recall_low"]);
});

test("orientation errors and a family score of 2+ each add a concern", () => {
  assert.deepEqual(memoryConcerns({ band: "none", animals: 12, delayed: 6, orientationErrors: 1, informant: 2 }), ["orientation", "informant"]);
  assert.deepEqual(memoryConcerns({ band: "none", animals: 12, delayed: 6, orientationErrors: 0, informant: 1 }), []);
});

test("skipped steps never count as concerns", () => {
  assert.deepEqual(memoryConcerns({ band: "none", animals: null, delayed: null }), []);
});

test("overall colour", () => {
  assert.equal(overall({ concerns: ["animals_low", "recall_low"] }), "red");
  assert.equal(overall({ concerns: ["animals_low", "informant"] }), "red");
  assert.equal(overall({ concerns: ["animals_low"] }), "amber");
  assert.equal(overall({ concerns: [], hearingRefer: true }), "amber");
  assert.equal(overall({ concerns: [], gds5: 3 }), "amber");
  assert.equal(overall({ concerns: [], gds5: 2 }), "green");
  assert.equal(overall({ concerns: [], phq2Yes: true }), "amber");
  assert.equal(overall({ concerns: [], icopeFails: ["mobility"] }), "amber");
  assert.equal(overall({ concerns: [], dropFromLast: true }), "amber");
  assert.equal(overall({ concerns: [] }), "green");
});

test("ICOPE card marks each of the six domains", () => {
  const card = icopeCard({
    concerns: [], chairRiseSeconds: 15, weightLoss: false, appetiteLoss: false,
    visionTrouble: false, eyeProblem: false, hearingRefer: false, hearingSelf: false, phq2Yes: false, gds5: 1,
  });
  assert.equal(card.mobility.status, "care");
  assert.deepEqual(card.mobility.reasons, ["chair_rise_slow"]);
  assert.equal(card.cognition.status, "ok");
  assert.equal(card.nutrition.status, "ok");
  assert.equal(card.vision.status, "ok");
  assert.equal(card.hearing.status, "ok");
  assert.equal(card.mood.status, "ok");
});

test("ICOPE card shows 'not done' for steps that were skipped", () => {
  const card = icopeCard({ concerns: [], chairRiseSeconds: null });
  assert.equal(card.mobility.status, "not_done");
});

test("ICOPE card flags nutrition, vision, hearing, mood and cognition", () => {
  const card = icopeCard({
    concerns: ["recall_low"], chairRiseSeconds: 10, weightLoss: true, appetiteLoss: false,
    visionTrouble: true, eyeProblem: false, hearingRefer: true, hearingSelf: false, phq2Yes: false, gds5: 3,
  });
  assert.equal(card.cognition.status, "care");
  assert.deepEqual(card.nutrition.reasons, ["weight_loss"]);
  assert.equal(card.vision.status, "care");
  assert.deepEqual(card.hearing.reasons, ["din_refer"]);
  assert.deepEqual(card.mood.reasons, ["gds5_high"]);
});

test("a drop from the person's last check is noticed", () => {
  assert.equal(dropFromLast({ animals: 12, delayed: 6 }, { animals: 9, delayed: 6 }), true);
  assert.equal(dropFromLast({ animals: 12, delayed: 6 }, { animals: 10, delayed: 4 }), true);
  assert.equal(dropFromLast({ animals: 12, delayed: 6 }, { animals: 10, delayed: 5 }), false);
  assert.equal(dropFromLast(null, { animals: 3, delayed: 0 }), false);
});
