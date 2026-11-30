// The follow-up plan for one check: 7-day and 30-day follow-ups and the 6-month recheck,
// each due, overdue, upcoming or done, with calendar reminders that carry no health details.
import { CalendarPlus, Check, Undo2 } from "lucide-react";
import { InfoDisclosure } from "./kit.jsx";
import { followUps, toIcs } from "../core/followup.js";
import { updateCheck } from "../store/db.js";
import { downloadText } from "../lib/download.js";

const STATE = { due: "Due now", overdue: "Overdue", upcoming: "Upcoming", done: "Done" };
const day = (iso) => { const d = new Date(`${iso}T00:00:00`); return { d: d.getDate(), m: d.toLocaleDateString("en-IN", { month: "short" }) }; };
const SHORT = { rvy: "the free hearing aid camp (RVY)", adip: "the ADIP hearing aid", nphce: "the NPHCE geriatric clinic", telemanas: "a call to Tele-MANAS 14416" };
const short = (id) => SHORT[id] || id;

export function exportReminders(checks) {
  const now = new Date();
  const files = checks.map((c) => toIcs(c, followUps(c, now), now));
  // One calendar file: keep the first file's header, then every event from all of them.
  const events = files.map((f) => f.slice(f.indexOf("BEGIN:VEVENT"), f.lastIndexOf("END:VCALENDAR"))).join("");
  const head = files[0]?.slice(0, files[0].indexOf("BEGIN:VEVENT")) ?? "BEGIN:VCALENDAR\r\nVERSION:2.0\r\n";
  downloadText(checks.length === 1 ? `shrutismriti-${(checks[0].person?.name || "elder").replace(/\W+/g, "-").toLowerCase()}.ics` : "shrutismriti-follow-ups.ics", `${head}${events}END:VCALENDAR\r\n`, "text/calendar");
}

export default function FollowUpPlan({ check, onChange, showExport = true }) {
  const items = followUps(check);
  const mark = async (id, done) => {
    const followups = { ...(check.followups || {}) };
    if (done) followups[id] = new Date().toISOString(); else delete followups[id];
    const next = await updateCheck(check.id, { followups });
    if (next) onChange?.(next);
  };
  const open = items.filter((i) => i.state !== "done").length;
  return (
    <div className="planbox">
      <ul className="plan">
        {items.map((it) => {
          const { d, m } = day(it.due);
          return (
            <li key={it.id} className={it.state}>
              <span className="when"><b>{d}</b><span>{m}</span></span>
              <span className="what">
                <b>{it.title}</b>
                <span className={`badge ${it.state}`}><span className="dot" />{STATE[it.state]}</span>
                <span className="ask">{it.ask}{it.routes.length ? ` Ask about: ${it.routes.map(short).join(", ")}.` : ""}</span>
              </span>
              {it.state === "done"
                ? <button type="button" className="btn quiet small noprint" onClick={() => mark(it.id, false)}><Undo2 size={18} aria-hidden="true" />Undo</button>
                : <button type="button" className="btn quiet small noprint" onClick={() => mark(it.id, true)}><Check size={18} aria-hidden="true" />Mark done</button>}
            </li>
          );
        })}
      </ul>
      {showExport && open > 0 && (
        <div className="plan-export noprint">
          <button type="button" className="btn ghost" onClick={() => exportReminders([check])}><CalendarPlus size={20} aria-hidden="true" />Add reminders to calendar</button>
          <InfoDisclosure label="What goes in the calendar?">
            <p>Only the name and the visit go into the calendar. No result or health details.</p>
          </InfoDisclosure>
        </div>
      )}
    </div>
  );
}
