import { test } from "node:test";
import assert from "node:assert/strict";
import { followUps, nextFollowUp, dueCount, toIcs, FOLLOWUP_ROUTES } from "../src/core/followup.js";

// 11:00 in India on 29 Nov 2026
const AT = "2026-11-29T05:30:00.000Z";
const check = (over = {}) => ({ id: "c1", finishedAt: AT, person: { name: "Ramamma" }, summary: { colour: "green", routes: [] }, ...over });
const red = (over = {}) => check({ summary: { colour: "red", routes: [{ id: "nphce" }, { id: "rvy" }, { id: "elderline" }] }, ...over });
const ids = (items) => items.map((i) => i.id);

test("green with nothing to follow up: only the 6-month recheck", () => {
  const items = followUps(check(), new Date(AT));
  assert.deepEqual(ids(items), ["recheck"]);
  assert.equal(items[0].due, "2027-05-29");
});

test("amber or red: a 7-day and a 30-day follow-up, then the recheck", () => {
  for (const colour of ["amber", "red"]) {
    const items = followUps(check({ summary: { colour, routes: [] } }), new Date(AT));
    assert.deepEqual(ids(items), ["day7", "day30", "recheck"]);
    assert.deepEqual(items.map((i) => i.due), ["2026-12-06", "2026-12-29", "2027-05-29"]);
  }
});

test("green with a free hearing aid to collect still gets the 7-day follow-up", () => {
  const items = followUps(check({ summary: { colour: "green", routes: [{ id: "rvy" }, { id: "elderline" }] } }), new Date(AT));
  assert.deepEqual(ids(items), ["day7", "recheck"]);
  assert.deepEqual(items[0].routes, ["rvy"]);
});

test("helplines and cards alone need no 7-day visit", () => {
  const items = followUps(check({ summary: { colour: "green", routes: [{ id: "vayvandana" }, { id: "elderline" }] } }), new Date(AT));
  assert.deepEqual(ids(items), ["recheck"]);
  assert.ok(!FOLLOWUP_ROUTES.includes("elderline"));
});

test("the 7-day follow-up lists the places to ask about, in result order", () => {
  assert.deepEqual(followUps(red(), new Date(AT))[0].routes, ["nphce", "rvy"]);
});

test("the day is the Indian calendar day, even late at night", () => {
  // 23:30 in India on 29 Nov is 18:00 UTC the same day; 00:30 on 30 Nov is 19:00 UTC on the 29th.
  assert.equal(followUps(red({ finishedAt: "2026-11-29T18:00:00Z" }), new Date(AT))[0].due, "2026-12-06");
  assert.equal(followUps(red({ finishedAt: "2026-11-29T19:00:00Z" }), new Date(AT))[0].due, "2026-12-07");
});

test("the 6-month recheck stays inside short months", () => {
  const items = followUps(check({ finishedAt: "2026-08-31T05:30:00Z" }), new Date(AT));
  assert.equal(items[0].due, "2027-02-28");
});

test("states: upcoming before the day, due from the day, overdue a week later, done when marked", () => {
  const at = (iso) => followUps(red(), new Date(iso))[0].state;
  assert.equal(at("2026-12-01T05:00:00Z"), "upcoming");
  assert.equal(at("2026-12-06T05:00:00Z"), "due");
  assert.equal(at("2026-12-12T05:00:00Z"), "due");
  assert.equal(at("2026-12-13T05:00:00Z"), "overdue");
  const done = followUps(red({ followups: { day7: "2026-12-05T08:00:00Z" } }), new Date("2026-12-20T05:00:00Z"))[0];
  assert.equal(done.state, "done");
  assert.equal(done.doneAt, "2026-12-05T08:00:00Z");
});

test("the next follow-up is the earliest one not done", () => {
  assert.equal(nextFollowUp(followUps(red(), new Date(AT))).id, "day7");
  assert.equal(nextFollowUp(followUps(red({ followups: { day7: AT } }), new Date(AT))).id, "day30");
  assert.equal(nextFollowUp(followUps(red({ followups: { day7: AT, day30: AT, recheck: AT } }), new Date(AT))), null);
});

test("dueCount counts due and overdue follow-ups across everyone", () => {
  const now = new Date("2026-12-30T05:00:00Z");
  // red: day7 overdue, day30 due; green: recheck upcoming
  assert.equal(dueCount([red(), check({ id: "c2" })], now), 2);
  assert.equal(dueCount([red({ followups: { day7: AT } })], now), 1);
  assert.equal(dueCount([], now), 0);
});

const lines = (ics) => ics.split("\r\n");

test("calendar file: one all-day event per open follow-up, with CRLF lines", () => {
  const items = followUps(red(), new Date(AT));
  const ics = toIcs(red(), items, new Date(AT));
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.equal(ics.split("BEGIN:VEVENT").length - 1, 3);
  assert.ok(ics.includes("DTSTART;VALUE=DATE:20261206\r\nDTEND;VALUE=DATE:20261207"));
  assert.ok(ics.includes("DTSTART;VALUE=DATE:20270529"));
  assert.ok(ics.includes("BEGIN:VALARM"));
  const uids = lines(ics).filter((l) => l.startsWith("UID:"));
  assert.equal(new Set(uids).size, 3);
  assert.ok(!/\n(?<!\r\n)/.test(ics.replace(/\r\n/g, "")), "no bare newlines");
});

test("calendar file: done follow-ups are left out", () => {
  const c = red({ followups: { day7: AT } });
  const ics = toIcs(c, followUps(c, new Date(AT)), new Date(AT));
  assert.equal(ics.split("BEGIN:VEVENT").length - 1, 2);
  assert.ok(!ics.includes("20261206"));
});

test("calendar file: no health details leave the app", () => {
  const ics = toIcs(red(), followUps(red(), new Date(AT)), new Date(AT)).toLowerCase();
  for (const word of ["red", "amber", "dementia", "memory", "hearing", "nphce", "clinic", "mood"]) {
    assert.ok(!ics.includes(word), `calendar text mentions "${word}"`);
  }
  assert.ok(ics.includes("ramamma"));
});

test("calendar file: commas, semicolons and backslashes in a name are escaped", () => {
  const c = red({ person: { name: "Ram, Kumar; Sr\\" } });
  const ics = toIcs(c, followUps(c, new Date(AT)), new Date(AT));
  assert.ok(ics.includes("Ram\\, Kumar\\; Sr\\\\"));
});

test("calendar file: long lines are folded at 75 octets", () => {
  const c = red({ person: { name: "Ramamma ".repeat(20).trim() } });
  const ics = toIcs(c, followUps(c, new Date(AT)), new Date(AT));
  for (const l of lines(ics)) assert.ok(Buffer.byteLength(l, "utf8") <= 75, `line too long: ${l}`);
  assert.ok(lines(ics).some((l) => l.startsWith(" ")), "a continuation line starts with a space");
});
