import { useEffect, useState } from "react";
import {
  Mic, Send, Users, CirclePlay, ChevronRight, Clock, Languages, ServerOff,
  ShieldCheck, Ear, ListOrdered, PawPrint, CalendarDays, RotateCcw, HeartPulse, Armchair, BellRing,
} from "lucide-react";
import { listChecks, latestByPerson } from "../store/db.js";
import { dueCount } from "../core/followup.js";
import { getSession } from "../store/session.js";
import { go } from "../lib/router.js";
import { STEPS } from "../ui/Rail.jsx";
import { Icon, Screen, BigAction, Stat, ListRow, IconTile, InfoDisclosure, Chip } from "../ui/kit.jsx";

// The logo, alive: 24 dots for the 24 hearing rounds, sized like a voice; 10 for the ten words; the bindu.
const env = (i, n) => { const t = (i / n) * Math.PI * 2; return 0.5 + 0.34 * Math.sin(3 * t + 0.6) + 0.16 * Math.sin(7 * t + 1.9); };
function RingArt() {
  return (
    <div className="ringart" aria-hidden="true">
      <svg viewBox="0 0 64 64">
        <defs>
          <linearGradient id="hero-g" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: "var(--grad-1)" }} /><stop offset=".55" style={{ stopColor: "var(--grad-2)" }} /><stop offset="1" style={{ stopColor: "var(--grad-3)" }} />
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

// One icon per spoken step, in the same order as STEPS.
const STEP_ICON = { consent: ShieldCheck, hearing: Ear, words: ListOrdered, animals: PawPrint, orientation: CalendarDays, delayed: RotateCcw, questions: HeartPulse, mobility: Armchair, family: Users };

export default function Home() {
  const [stats, setStats] = useState({ checks: null, due: 0 });
  const inProgress = getSession();
  useEffect(() => {
    listChecks().then((c) => setStats({ checks: c.length, due: dueCount(latestByPerson(c)) })).catch(() => setStats({ checks: 0, due: 0 }));
  }, []);

  return (
    <Screen className="home">
      <section className="panel glow hero">
        <RingArt />
        <p className="script" lang="hi">श्रुति स्मृति</p>
        <h1>Hearing and memory check</h1>
        <p className="lede">No reading needed.</p>
        <div className="hero-actions">
          {inProgress
            ? <BigAction icon={CirclePlay} label={`Continue ${inProgress.person?.name ? `${inProgress.person.name}'s` : "the"} check`} onClick={() => go("/check")} />
            : <BigAction icon={Mic} label="Start a check" onClick={() => go("/setup")} />}
          <BigAction icon={Send} variant="ghost" label="Check a parent far away" onClick={() => go("/family")} />
        </div>
      </section>

      <div className="stats">
        <Stat icon={Clock} value="8" label="minutes" />
        <Stat icon={Languages} value="23" label="languages" tone="haldi" />
        <Stat icon={ServerOff} value="0" label="servers" tone="ok" />
      </div>

      <ListRow
        icon={Users}
        tone="ok"
        title="My elders"
        meta={stats.checks ? `${stats.checks} check${stats.checks > 1 ? "s" : ""}` : null}
        trailing={<>
          {stats.due > 0 && <Chip icon={BellRing} tone="warn">{stats.due} due</Chip>}
          <Icon as={ChevronRight} size="m" className="flip" />
        </>}
        onClick={() => go("/elders")}
      />

      <ol className="stepgrid" aria-label="Nine steps">
        {STEPS.map((s) => (
          <li key={s.id}>
            <IconTile icon={STEP_ICON[s.id] || HeartPulse} tone="accent" />
            <span>{s.label}</span>
          </li>
        ))}
      </ol>

      <InfoDisclosure label="About this check">
        <p>56.5% of Indians over 60 never went to school. The usual memory test needs reading, so this one is spoken.</p>
        <p>No server stores a result. Everything stays on this phone.</p>
        <p>An awareness and referral check, not a diagnosis. Built on published methods: digits-in-noise, the 10/66 word list, WHO ICOPE, GDS-5 and CSI-D.</p>
        <p>Built by voice with Wispr Flow.</p>
      </InfoDisclosure>
    </Screen>
  );
}
