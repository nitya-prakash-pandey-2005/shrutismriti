// Team calibration for the hearing test (#/selfcheck). People with normal hearing should land well below the
// referral cutoff, and two runs should agree within about 2 dB. With the volume turned right down, it must refer.
import { useState } from "react";
import { Activity, Users, Play, Languages, Repeat, Volume1, Headphones, CircleCheck, TriangleAlert } from "lucide-react";
import Hearing from "../steps/Hearing.jsx";
import { pack } from "../lib/i18n.js";
import { LANGS } from "../content/index.js";
import { DIN_CUTOFF } from "../core/din.js";
import { Screen, Chip, Field, BigAction, IconTile } from "../ui/kit.jsx";

const KEY = "shrutismriti.selfcheck";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const CODES = ["hi", "en", "kn", "ta", "te", "bn", "mr", "ml", "gu", "pa", "od"];

export default function SelfCheck() {
  const [runs, setRuns] = useState(load);
  const [lang, setLang] = useState("hi");
  const [mode, setMode] = useState("tap");
  const [running, setRunning] = useState(0);
  const last2 = runs.slice(-2);
  const diff = last2.length === 2 ? Math.abs(last2[0].srt - last2[1].srt) : null;
  const options = CODES.map((c) => LANGS.find((l) => l.code === c)).filter(Boolean);

  const done = (r) => {
    const next = [...runs, { srt: r.srt, at: new Date().toISOString(), lang, antiphasic: r.antiphasic }];
    setRuns(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* blocked */ }
  };

  return (
    <Screen
      narrow
      icon={Activity}
      title="Hearing self-check"
      actions={<Chip icon={Users} tone="accent">Team tool</Chip>}
      infoLabel="How to use"
      info={<>
        <p>For the team, not for elders. Run it twice with earphones at a comfortable volume, then once with the volume turned right down.</p>
        <p>Two runs should agree within 2 dB. If they differ by more, check earphones and room noise. With the volume turned down it should refer (above {DIN_CUTOFF} dB).</p>
      </>}
      className="selfcheck"
    >
      <ol className="flow3" aria-label="Three runs">
        <li><IconTile icon={Headphones} /><span>Run 1</span></li>
        <li><IconTile icon={Repeat} /><span>Run 2</span></li>
        <li><IconTile icon={Volume1} tone="haldi" /><span>Volume down</span></li>
      </ol>

      <section className="panel">
        <Field icon={Languages} label="Language" htmlFor="sc-lang">
          <select id="sc-lang" value={lang} onChange={(e) => setLang(e.target.value)}>
            {options.map((l) => <option key={l.code} value={l.code}>{l.native} ({l.name})</option>)}
          </select>
        </Field>
        <BigAction icon={Play} label={running ? "Run again" : "Start a run"} onClick={() => setRunning((n) => n + 1)} />
        {runs.length > 0 && (
          <div className="chiprow runs" aria-label="Latest runs">
            {runs.slice(-6).map((r, i) => {
              const refer = r.srt > DIN_CUTOFF;
              return <Chip key={i} icon={refer ? TriangleAlert : CircleCheck} tone={refer ? "alert" : "ok"}>{r.srt.toFixed(1)} dB {refer ? "refer" : "pass"}</Chip>;
            })}
          </div>
        )}
        {diff != null && (
          <div className="chiprow">
            <Chip icon={diff <= 2 ? CircleCheck : TriangleAlert} tone={diff <= 2 ? "ok" : "warn"}>{diff <= 2 ? "Within 2 dB" : `Differs ${diff.toFixed(1)} dB`}</Chip>
          </div>
        )}
      </section>

      {running > 0 && (
        <Hearing key={running} s={{ lang, person: { earphones: true }, antiphasic: false }} p={pack(lang)} mode={mode} setMode={setMode} next={() => {}} onFinish={done} />
      )}
    </Screen>
  );
}
