// The ASHA's follow-up plan after a check, and a calendar file to remind them.
//   day7:    amber or red, or a referral to act on: visit and ask whether they went.
//   day30:   amber or red: confirm they saw a doctor (referral completion).
//   recheck: everyone, 6 months later, with the alternate word list.
// Dates are Indian calendar days (UTC+5:30). Pure: the same check and time always give the same plan.

export const FOLLOWUP_ROUTES = ["rvy", "adip", "nphce", "telemanas"];
const GRACE_DAYS = 7;
const IST_MINUTES = 330;

const TITLES = {
  day7: "7-day follow-up",
  day30: "30-day follow-up",
  recheck: "6-month recheck",
};
const ASKS = {
  day7: "Visit or call. Ask whether they went for the help suggested.",
  day30: "Confirm that they saw a doctor, and note what was found.",
  recheck: "Run the check again. ShrutiSmriti uses the other word list.",
};

/** "YYYY-MM-DD" of an instant, in a fixed UTC offset. */
export function dayOf(when, offsetMinutes = IST_MINUTES) {
  const t = new Date(when).getTime() + offsetMinutes * 60000;
  return new Date(t).toISOString().slice(0, 10);
}

const parse = (day) => { const [y, m, d] = day.split("-").map(Number); return { y, m, d }; };
const fmt = (y, m, d) => `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export function addDays(day, n) {
  const { y, m, d } = parse(day);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function addMonthsDay(day, n) {
  const { y, m, d } = parse(day);
  const first = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return fmt(first.getUTCFullYear(), first.getUTCMonth() + 1, Math.min(d, last));
}

function stateOf(due, today, doneAt) {
  if (doneAt) return "done";
  if (today < due) return "upcoming";
  return today < addDays(due, GRACE_DAYS) ? "due" : "overdue";
}

/**
 * check: { id, finishedAt, summary: { colour, routes: [{ id }] }, followups?: { day7?: iso, ... } }
 * Returns [{ id, title, ask, due: "YYYY-MM-DD", state, doneAt, routes }] in date order.
 */
export function followUps(check, now = new Date()) {
  const colour = check?.summary?.colour;
  const act = (check?.summary?.routes ?? []).map((r) => r.id).filter((id) => FOLLOWUP_ROUTES.includes(id));
  const concern = colour === "amber" || colour === "red";
  const start = dayOf(check.finishedAt);
  const today = dayOf(now);
  const done = check.followups ?? {};
  const plan = [];
  if (concern || act.length) plan.push(["day7", addDays(start, 7)]);
  if (concern) plan.push(["day30", addDays(start, 30)]);
  plan.push(["recheck", addMonthsDay(start, 6)]);
  return plan.map(([id, due]) => ({
    id, title: TITLES[id], ask: ASKS[id], due,
    state: stateOf(due, today, done[id]),
    doneAt: done[id] ?? null,
    routes: id === "day7" ? act : [],
  }));
}

/** The earliest follow-up not yet done, or null. */
export const nextFollowUp = (items) => items.find((i) => i.state !== "done") ?? null;

/** How many follow-ups are due or overdue across these checks (one latest check per person). */
export function dueCount(checks, now = new Date()) {
  return checks.reduce((n, c) => n + followUps(c, now).filter((i) => i.state === "due" || i.state === "overdue").length, 0);
}

// ---------- calendar file (RFC 5545) ----------

const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

const enc = new TextEncoder();

/** Fold a content line at 75 octets, never splitting a UTF-8 character. */
function fold(line) {
  const out = [];
  let cur = "";
  let bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    const limit = out.length ? 74 : 75; // continuation lines start with one space
    if (bytes + b > limit) { out.push(cur); cur = ""; bytes = 0; }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.map((l, i) => (i ? ` ${l}` : l)).join("\r\n");
}

const stamp = (d) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const compact = (day) => day.replace(/-/g, "");

/**
 * A calendar file with one all-day event, and a 9 am reminder, for each open follow-up.
 * Only the elder's name and the kind of visit go in: no result, no condition, no referral.
 */
export function toIcs(check, items, now = new Date()) {
  const name = check?.person?.name?.trim() || "Elder";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ShrutiSmriti//Follow-ups//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const it of items.filter((i) => i.state !== "done")) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${check.id}-${it.id}@shrutismriti`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART;VALUE=DATE:${compact(it.due)}`,
      `DTEND;VALUE=DATE:${compact(addDays(it.due, 1))}`,
      `SUMMARY:${esc(`ShrutiSmriti ${it.title}: ${name}`)}`,
      `DESCRIPTION:${esc(`${it.ask} Open ShrutiSmriti on this phone for the details.`)}`,
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc(`${it.title}: ${name}`)}`,
      "TRIGGER:PT9H",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
