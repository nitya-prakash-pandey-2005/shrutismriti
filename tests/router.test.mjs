import { test } from "node:test";
import assert from "node:assert/strict";
import { routes } from "../src/core/router.js";

const ids = (r) => r.map((x) => x.id);

test("a 72-year-old BPL elder who needs a hearing check is routed to a free hearing aid and Vay Vandana", () => {
  const r = routes({ age: 72, hearingRefer: true, bplOrIncomeUnder15k: true, memoryColour: "green" });
  assert.ok(ids(r).includes("rvy"));
  assert.ok(ids(r).includes("vayvandana"));
  assert.ok(ids(r).includes("elderline"));
  const rvy = r.find((x) => x.id === "rvy");
  assert.equal(rvy.confidence, "eligible");
  assert.ok(rvy.steps.some((s) => /Aadhaar/.test(s)));
});

test("when income is not known yet, the free hearing aid is offered as 'check eligibility'", () => {
  const r = routes({ age: 66, hearingRefer: true, bplOrIncomeUnder15k: null });
  assert.equal(r.find((x) => x.id === "rvy").confidence, "check");
});

test("above the income limit, no free hearing aid is promised", () => {
  const r = routes({ age: 66, hearingRefer: true, bplOrIncomeUnder15k: false });
  assert.ok(!ids(r).includes("rvy"));
});

test("a 65-year-old with low mood gets Tele-MANAS but not Vay Vandana", () => {
  const r = routes({ age: 65, moodFlag: true });
  assert.ok(ids(r).includes("telemanas"));
  assert.equal(r.find((x) => x.id === "telemanas").phone, "14416");
  assert.ok(!ids(r).includes("vayvandana"));
});

test("memory concerns route to the NPHCE geriatric clinic with the B12 and thyroid tests", () => {
  const r = routes({ age: 64, memoryColour: "red" });
  const n = r.find((x) => x.id === "nphce");
  assert.ok(n);
  assert.ok(n.steps.some((s) => /B12/.test(s) && /thyroid/i.test(s)));
});

test("UDID card holders with a hearing referral also see ADIP", () => {
  assert.ok(ids(routes({ age: 61, hearingRefer: true, udid40: true })).includes("adip"));
});

test("under 60 with nothing flagged returns no routes", () => {
  assert.deepEqual(routes({ age: 55 }), []);
});

import { routeInfo } from "../src/core/router.js";
test("routeInfo gives a route's details by id, and null for unknown ids", () => {
  assert.equal(routeInfo("telemanas").phone, "14416");
  assert.equal(routeInfo("nope"), null);
});
