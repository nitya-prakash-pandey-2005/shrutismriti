// The ASHA's follow-up list: the latest result per person, follow-ups due now, and calendar reminders.
import { useEffect, useState } from "react";
import { CalendarPlus, ChevronDown, ChevronUp, Mic, Users, BellRing, Flag, Bell, CircleCheck, ShieldCheck, TriangleAlert, CircleAlert } from "lucide-react";
import { listChecks, latestByPerson } from "../store/db.js";
import { followUps, nextFollowUp } from "../core/followup.js";
import { go } from "../lib/router.js";
import { VERDICT, fmtDate } from "../ui/labels.js";
import FollowUpPlan, { exportReminders } from "../ui/FollowUpPlan.jsx";
import { Screen, Stat, Empty, BigAction, InfoDisclosure, Loading } from "../ui/kit.jsx";

const RANK = { overdue: 0, due: 1, upcoming: 2 };
const STATE = { due: "due now", overdue: "overdue", upcoming: "on" };
const MARK = { green: ShieldCheck, amber: TriangleAlert, red: CircleAlert };
const TONE = { green: "ok", amber: "warn", red: "alert" };

export default function Elders() {
  const [checks, setChecks] = useState(null);
  const [open, setOpen] = useState(null);
  useEffect(() => { listChecks().then(setChecks); }, []);
  if (!checks) return <Loading />;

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
    <Screen
      icon={Users}
      tone="ok"
      title="My elders"
      infoLabel="How follow-up works"
      info={<p>Stored only on this phone. Red and amber get a 7-day and a 30-day follow-up; everyone gets a 6-month recheck.</p>}
      actions={people.length > 0 && <BigAction icon={CalendarPlus} variant="ghost" label="Calendar" aria-label="Add all reminders to calendar" className="cal-btn" onClick={() => exportReminders(people.map((p) => p.c))} />}
      className="elders-screen"
    >
      {people.length === 0 ? (
        <Empty icon={Users} title="No checks yet" action={<BigAction icon={Mic} label="Start a check" onClick={() => go("/setup")} />} />
      ) : (
        <>
          <div className="stats">
            <Stat icon={Users} value={people.length} label="People" />
            <Stat icon={BellRing} value={dueNow} label="Due now" tone={dueNow ? "haldi" : "muted"} />
            <Stat icon={Flag} value={flagged} label="Flagged" tone={flagged ? "warn" : "muted"} />
          </div>

          <div className="elders">
            {people.map(({ c, next, n }) => {
              const Mark = MARK[c.summary.colour] || ShieldCheck;
              const tone = TONE[c.summary.colour];
              return (
                <article className="elder" key={c.id}>
                  <span className={`sw ${c.summary.colour}`} aria-hidden="true" />
                  <span className="avatar" aria-hidden="true">{(c.person.name || "E").trim().charAt(0).toUpperCase()}</span>
                  <div className="elder-main">
                    <div className="name">{c.person.name}<span className="muted small age"> {c.person.age}</span></div>
                    <div className="meta">
                      {next
                        ? <span className={`badge ${next.state}`}><Bell size={14} aria-hidden="true" />{next.title} {STATE[next.state]}{next.state === "upcoming" ? ` ${fmtDate(next.due)}` : ""}</span>
                        : <span className="badge done"><CircleCheck size={14} aria-hidden="true" />All follow-ups done</span>}
                      <span className="muted small">Last check {fmtDate(c.finishedAt)}{n > 1 ? ` · ${n} checks` : ""}</span>
                    </div>
                  </div>
                  <span className={`badge ${tone} status`}><Mark size={16} aria-hidden="true" />{VERDICT[c.summary.colour].label}</span>
                  <div className="elder-act">
                    <button type="button" className="btn quiet" aria-expanded={open === c.id} onClick={() => setOpen(open === c.id ? null : c.id)}>
                      {open === c.id ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}Plan
                    </button>
                    <button type="button" className="btn quiet" onClick={() => go(`/result/${c.id}`)}>Result</button>
                    <button type="button" className="btn" onClick={() => go(`/setup?recheck=${c.id}`)}>Recheck</button>
                  </div>
                  {open === c.id && <div className="plan-wrap"><FollowUpPlan check={c} onChange={replace} /></div>}
                </article>
              );
            })}
          </div>
        </>
      )}
    </Screen>
  );
}
