// The ASHA's follow-up list: latest result per person, pending referrals, and who is due for a recheck.
import { useEffect, useState } from "react";
import { listChecks, personKey } from "../store/db.js";
import { go } from "../lib/router.js";
import { VERDICT, fmtDate, addMonths } from "../ui/labels.js";

export default function Elders() {
  const [checks, setChecks] = useState(null);
  useEffect(() => { listChecks().then(setChecks); }, []);
  if (!checks) return <p className="muted">Loading…</p>;

  const people = [];
  const seen = new Map();
  for (const c of checks) {
    const k = personKey(c.person);
    if (!seen.has(k)) { seen.set(k, people.length); people.push({ latest: c, count: 1 }); }
    else people[seen.get(k)].count++;
  }
  const now = Date.now();

  return (
    <div style={{ maxWidth: 880 }}>
      <h1>My elders</h1>
      <p className="lede">Stored only on this phone. Red and amber first means: follow up within 7 days, and check again at 30 days that they saw the doctor.</p>
      {people.length === 0 && (
        <div className="panel"><p>No checks yet.</p><button type="button" className="btn" onClick={() => go("/setup")}>Start a check</button></div>
      )}
      <div className="elders">
        {people
          .sort((a, b) => ["red", "amber", "green"].indexOf(a.latest.summary.colour) - ["red", "amber", "green"].indexOf(b.latest.summary.colour))
          .map(({ latest: c, count }) => {
            const due = addMonths(c.finishedAt, 6);
            const overdue = new Date(due).getTime() < now;
            const pending = c.summary.routes.filter((r) => !["elderline"].includes(r.id)).length;
            return (
              <div className="elder" key={c.id}>
                <span className={`sw ${c.summary.colour}`} aria-hidden="true" />
                <div>
                  <b>{c.person.name}</b>, {c.person.age} · {VERDICT[c.summary.colour].label}
                  <div className="muted small">
                    Last check {fmtDate(c.finishedAt)}{count > 1 ? ` (${count} checks)` : ""} · {pending ? `${pending} referral${pending > 1 ? "s" : ""} to follow up` : "no referrals"} · {overdue ? "recheck overdue" : `recheck by ${fmtDate(due)}`}
                  </div>
                </div>
                <div className="row">
                  <button type="button" className="btn small quiet" onClick={() => go(`/result/${c.id}`)}>Result</button>
                  <button type="button" className="btn small" onClick={() => go(`/setup?recheck=${c.id}`)}>Recheck</button>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
