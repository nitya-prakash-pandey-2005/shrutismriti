import { test } from "node:test";
import assert from "node:assert/strict";
import { summarise } from "../src/lib/summary.js";

const base = {
  person: { name: "Ramamma", age: 66, gender: "f", schooling: "none" },
  lang: "kn",
  answers: {
    din: { srt: -9.2 },
    trials: [4, 6, 7],
    animals: { count: 12 },
    orientation: { day: true, place: true },
    delayed: 5,
    icope: { weightLoss: false, appetiteLoss: false, visionTrouble: false, eyeProblem: false, hearingSelf: false },
    phq2: ["no", "no"],
    gds5: ["yes", "no", "no", "no", "no"],
    chairRiseSeconds: 11,
    csid: ["no", "no", "no", "no", "no", "no"],
    incomeOk: null,
  },
};
const withAnswers = (a) => ({ ...base, answers: { ...base.answers, ...a } });
const routeIds = (s) => s.routes.map((r) => r.id);

test("a healthy check is green and only lists Elderline", () => {
  const s = summarise(base);
  assert.equal(s.colour, "green");
  assert.deepEqual(routeIds(s), ["elderline"]);
  assert.equal(s.scores.gds5, 0);
  assert.equal(s.hearingRefer, false);
});

test("low animal naming and low recall for someone never schooled is red and routes to the NPHCE clinic", () => {
  const s = summarise(withAnswers({ animals: { count: 7 }, delayed: 2 }));
  assert.equal(s.colour, "red");
  assert.equal(s.memoryColour, "red");
  assert.ok(routeIds(s).includes("nphce"));
  assert.equal(s.icope.cognition.status, "care");
});

test("a hearing referral at 72 with low income routes to a free hearing aid and Vay Vandana", () => {
  const s = summarise({ ...withAnswers({ din: { srt: -3.1 }, incomeOk: true }), person: { ...base.person, age: 72 } });
  assert.equal(s.colour, "amber");
  assert.equal(s.hearingRefer, true);
  assert.ok(routeIds(s).includes("rvy"));
  assert.ok(routeIds(s).includes("vayvandana"));
});

test("low mood routes to Tele-MANAS", () => {
  const s = summarise(withAnswers({ gds5: ["no", "yes", "yes", "no", "no"] }));
  assert.equal(s.scores.gds5, 3);
  assert.equal(s.moodFlag, true);
  assert.ok(routeIds(s).includes("telemanas"));
});

test("family answers count: two or more 'yes' make one memory concern", () => {
  const s = summarise(withAnswers({ csid: ["yes", "yes", "no", "no", "no", "no"] }));
  assert.equal(s.scores.informant, 2);
  assert.ok(s.concerns.includes("informant"));
});

test("skipped steps never invent problems", () => {
  const s = summarise({ ...base, answers: { din: null, trials: [], animals: null, orientation: null, delayed: null, icope: {}, phq2: [], gds5: [], chairRiseSeconds: null, csid: [] } });
  assert.equal(s.colour, "green");
  assert.equal(s.icope.mobility.status, "not_done");
  assert.equal(s.scores.srt, null);
});

test("a clear drop from the person's last check turns green into amber", () => {
  const s = summarise(withAnswers({ animals: { count: 9 } }), { animals: 13, delayed: 5 });
  assert.equal(s.colour, "amber");
  assert.equal(s.dropFromLast, true);
});


test("'No answer' to the day or place counts as an orientation error", () => {
  const s = summarise(withAnswers({ orientation: { day: null, place: true } }));
  assert.equal(s.scores.orientationErrors, 1);
  assert.ok(s.concerns.includes("orientation"));
});

test("a skipped hearing test shows 'not done', never 'no concern'", () => {
  const s = summarise(withAnswers({ din: null }));
  assert.equal(s.icope.hearing.status, "not_done");
  const said = summarise(withAnswers({ din: null, icope: { ...base.answers.icope, hearingSelf: true } }));
  assert.equal(said.icope.hearing.status, "care");
});
