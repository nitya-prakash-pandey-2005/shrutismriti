// The ASHA's follow-up list: the latest result per person, follow-ups due now, and calendar reminders.
import { useEffect, useState } from "react";
import { CalendarPlus, ChevronDown, ChevronUp, Mic } from "lucide-react";
import { listChecks, latestByPerson } from "../store/db.js";
import { followUps, nextFollowUp } from "../core/followup.js";
import { go } from "../lib/router.js";
import { VERDICT, fmtDate } from "../ui/labels.js";
import FollowUpPlan, { exportReminders } from "../ui/FollowUpPlan.jsx";

const RANK = { overdue: 0, due: 1, upcoming: 2 };
const STATE = { due: "due now", overdue: "overdue", upcoming: "on" };

export default function Elders() {
  const [checks, setChecks] = useState(null);
  const [open, setOpen] = useState(null);
  useEffect(() => { listChecks().then(setChecks); }, []);
  if (!checks) return <p className="muted">Loading…</p>;

  const counts = new Map();
  for (const c of checks) { const k = `${c.person?.name}|${c.person?.gender}`.toLowerCase(); counts.set(k, (counts.get(k) || 0) + 1); }
  const now = new Date();
  const people = latestByPerson(checks).map((c) => {
    const items = followUps(c, now);
    return { c, items, next: nextFollowUp(items), n: counts.get(`${c.person?.name}|${c.person?.gender}`.toLowerCase()) || 1 };
  });
  people.sort((a, b) => (RANK[a.next?.state] ?? 3) - (RANK[b.next?.state] ?? 3)
    || ["red", "amber", "green"].indexOf(a.c.summary.colour) - ["red", "amber", "green"].indexOf(b.c.summary.colour));
  const dueNow = people.reduce((n, p) => n + p.items.filter((i) => i.state === "due" || i.state === "overdue").length, 0);
  const flagged = people.filter((p) => p.c.summary.colour !== "green").length;
  const replace = (next) => setChecks((all) => all.map((x) => (x.id === next.id ? next : x)));

  return (
    <div>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-end", marginBottom: 6 }}>
        <div>
          <h1>My elders</h1>
          <p className="lede" style={{ marginBottom: 0 }}>Stored only on this phone. Red and amber get a 7-day and a 30-day follow-up; everyone gets a 6-month recheck.</p>
        </div>
        {people.length > 0 && (
          <button type="button" className="btn ghost small" onClick={() => exportReminders(people.map((p) => p.c))}>
            <CalendarPlus size={18} aria-hidden="true" />All reminders to calendar
          </button>
        )}
      </div>

      <div className="kpis">
        <div className="card kpi"><b>{people.length}</b><span>people checked on this phone</span></div>
        <div className="card kpi"><b className={dueNow ? "grad-text" : ""}>{dueNow}</b><span>follow-ups due or overdue now</span></div>
        <div className="card kpi"><b>{flagged}</b><span>with an amber or red result</span></div>
        <div className="card kpi"><b>{checks.length}</b><span>checks in total, including rechecks</span></div>
      </div>

      {people.length === 0 && (
        <div className="panel" style={{ maxWidth: 680 }}>
          <h3>No checks yet</h3>
          <p className="muted">Each finished check appears here with its follow-up plan.</p>
          <button type="button" className="btn" onClick={() => go("/setup")}><Mic size={19} aria-hidden="true" />Start a check</button>
        </div>
      )}

      <div className="elders">
        {people.map(({ c, items, next, n }) => (
          <article className="elder" key={c.id}>
            <span className={`sw ${c.summary.colour}`} aria-hidden="true" />
            <div style={{ minWidth: 0 }}>
              <div className="name">{c.person.name}<span className="muted small" style={{ fontFamily: "var(--font)", fontWeight: 400 }}> · {c.person.age} years</span></div>
              <div className="meta">
                <span className={`badge ${c.summary.colour === "green" ? "ok" : c.summary.colour === "amber" ? "warn" : "alert"}`}><span className="dot" />{VERDICT[c.summary.colour].label}</span>
                {next
                  ? <span className={`badge ${next.state}`}>{next.title} {STATE[next.state]}{next.state === "upcoming" ? ` ${fmtDate(next.due)}` : ""}</span>
                  : <span className="badge done">All follow-ups done</span>}
                <span className="muted small">Last check {fmtDate(c.finishedAt)}{n > 1 ? ` · ${n} checks` : ""}</span>
              </div>
            </div>
            <div className="row">
              <button type="button" className="btn small quiet" aria-expanded={open === c.id} onClick={() => setOpen(open === c.id ? null : c.id)}>
                {open === c.id ? <ChevronUp size={17} aria-hidden="true" /> : <ChevronDown size={17} aria-hidden="true" />}Plan
              </button>
              <button type="button" className="btn small quiet" onClick={() => go(`/result/${c.id}`)}>Result</button>
              <button type="button" className="btn small" onClick={() => go(`/setup?recheck=${c.id}`)}>Recheck</button>
            </div>
            {open === c.id && <div className="plan-wrap" style={{ gridColumn: "2 / -1" }}><FollowUpPlan check={c} onChange={replace} /></div>}
          </article>
        ))}
      </div>
    </div>
  );
}
