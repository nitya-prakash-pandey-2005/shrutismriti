import { useEffect, useState } from "react";
import { Mic, Send, Users, ArrowRight, PlayCircle } from "lucide-react";
import { listChecks, latestByPerson } from "../store/db.js";
import { dueCount } from "../core/followup.js";
import { getSession } from "../store/session.js";
import { go } from "../lib/router.js";
import { STEPS } from "../ui/Rail.jsx";

// The logo, alive: 24 dots for the 24 hearing rounds, sized like a voice; 10 for the ten words; the bindu.
const env = (i, n) => { const t = (i / n) * Math.PI * 2; return 0.5 + 0.34 * Math.sin(3 * t + 0.6) + 0.16 * Math.sin(7 * t + 1.9); };
function RingArt() {
  return (
    <div className="ringart" aria-hidden="true">
      <svg viewBox="0 0 64 64">
        <defs>
          <linearGradient id="hero-g" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#9a7bff" /><stop offset=".52" stopColor="#5b8cff" /><stop offset="1" stopColor="#2fd5f0" />
          </linearGradient>
        </defs>
        <g className="outer">
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
            return <circle key={i} cx={32 + 21 * Math.cos(a)} cy={32 + 21 * Math.sin(a)} r={0.85 + 2.45 * env(i, 24)} style={{ animationDelay: `${(i * 0.11).toFixed(2)}s` }} />;
          })}
        </g>
        <g className="inner">
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2 - Math.PI / 2 + Math.PI / 10;
            return <circle key={i} cx={32 + 11.5 * Math.cos(a)} cy={32 + 11.5 * Math.sin(a)} r="1.4" />;
          })}
        </g>
        <circle className="bindu" cx="32" cy="32" r="4.6" />
      </svg>
    </div>
  );
}

const GLOSS = ["Says yes or no", "3 digits in noise", "Hear, repeat ×3", "One minute", "ICOPE", "Delayed recall", "Eat, see, mood", "5 times, timed", "6 questions"];

export default function Home() {
  const [stats, setStats] = useState({ checks: null, due: 0 });
  const inProgress = getSession();
  useEffect(() => {
    listChecks().then((c) => setStats({ checks: c.length, due: dueCount(latestByPerson(c)) })).catch(() => setStats({ checks: 0, due: 0 }));
  }, []);

  return (
    <div>
      <section className="panel glow hero">
        <div>
          <p className="script" lang="hi">श्रुति स्मृति · सुनना और याद रखना</p>
          <h1>A hearing and memory check that needs no reading.</h1>
          <p className="lede">
            WHO's healthy-ageing check, entirely by voice, in the elder's own language. It finds hearing loss first,
            asks for treatable causes before any label, and sends each person to the help they are entitled to.
          </p>
          <div className="row">
            {inProgress
              ? <button type="button" className="btn" onClick={() => go("/check")}><PlayCircle size={20} aria-hidden="true" />Continue {inProgress.person?.name ? `${inProgress.person.name}'s` : "the"} check</button>
              : <button type="button" className="btn" onClick={() => go("/setup")}><Mic size={20} aria-hidden="true" />Start a check</button>}
            <button type="button" className="btn ghost" onClick={() => go("/family")}>Check a parent far away</button>
          </div>
        </div>
        <RingArt />
      </section>

      <div className="kpis">
        <div className="card kpi"><b className="grad-text">56.5%</b><span>of Indians over 60 never went to school. The usual memory test needs reading.</span></div>
        <div className="card kpi"><b>8 min</b><span>Hearing in noise, ten words, animals, mood, eating, seeing, moving.</span></div>
        <div className="card kpi"><b>23</b><span>languages: all 22 official languages of India, and English.</span></div>
        <div className="card kpi"><b>0</b><span>servers store a result. Everything stays on this phone.</span></div>
      </div>

      <div className="actions">
        <button type="button" className="choice" onClick={() => go(inProgress ? "/check" : "/setup")}>
          <span className="ic"><Mic size={20} /></span>
          <b>{inProgress ? "Continue the check" : "Start a check here"}</b>
          <span>{inProgress ? `${inProgress.person?.name || "An elder"}, step ${inProgress.step + 1} of 9.` : "For an ASHA or helper sitting with the elder. One phone, earphones for the hearing part."}</span>
          <span className="go">{inProgress ? "Continue" : "Begin"} <ArrowRight size={16} /></span>
        </button>
        <button type="button" className="choice" onClick={() => go("/family")}>
          <span className="ic haldi"><Send size={20} /></span>
          <b>Check a parent who lives far away</b>
          <span>Send a link on WhatsApp. They take the check on their own phone, and the result comes back to you.</span>
          <span className="go">Make a link <ArrowRight size={16} /></span>
        </button>
        <button type="button" className="choice" onClick={() => go("/elders")}>
          <span className="ic ok"><Users size={20} /></span>
          <b>My elders{stats.checks ? ` · ${stats.checks} check${stats.checks > 1 ? "s" : ""}` : ""}</b>
          <span>{stats.due ? `${stats.due} follow-up${stats.due > 1 ? "s" : ""} due now. ` : ""}7-day and 30-day follow-ups, and 6-month rechecks, with calendar reminders.</span>
          <span className="go">Open the list <ArrowRight size={16} /></span>
        </button>
      </div>

      <section className="section">
        <h2>Nine spoken steps</h2>
        <ol className="flowline">
          {STEPS.map((s, i) => <li key={s.id}><i>{String(i + 1).padStart(2, "0")}</i><b>{s.label}</b>{GLOSS[i]}</li>)}
        </ol>
        <p className="muted small" style={{ marginTop: 14 }}>
          An awareness and referral check, not a diagnosis. Built on published methods: digits-in-noise, the 10/66 word list, WHO ICOPE, GDS-5 and CSI-D.
        </p>
      </section>
    </div>
  );
}
