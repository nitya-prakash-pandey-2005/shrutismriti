// Team calibration for the hearing test (#/selfcheck). People with normal hearing should land well below the
// referral cutoff, and two runs should agree within about 2 dB. With the volume turned right down, it must refer.
import { useState } from "react";
import Hearing from "../steps/Hearing.jsx";
import { pack } from "../lib/i18n.js";
import { DIN_CUTOFF } from "../core/din.js";

const KEY = "shrutismriti.selfcheck";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

export default function SelfCheck() {
  const [runs, setRuns] = useState(load);
  const [lang, setLang] = useState("hi");
  const [mode, setMode] = useState("tap");
  const [running, setRunning] = useState(0);
  const last2 = runs.slice(-2);
  const diff = last2.length === 2 ? Math.abs(last2[0].srt - last2[1].srt) : null;

  const done = (r) => {
    const next = [...runs, { srt: r.srt, at: new Date().toISOString(), lang, antiphasic: r.antiphasic }];
    setRuns(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* blocked */ }
  };

  return (
    <div style={{ maxWidth: 880 }}>
      <h1>Hearing test self-check</h1>
      <p className="lede">For the team, not for elders. Run it twice with earphones at a comfortable volume, then once with the volume turned right down.</p>
      <div className="panel">
        <div className="row">
          <label>Digits: <select value={lang} onChange={(e) => setLang(e.target.value)}>{["hi", "en", "kn", "ta", "te", "bn", "mr", "ml", "gu", "pa", "od"].map((c) => <option key={c}>{c}</option>)}</select></label>
          <button type="button" className="btn" onClick={() => setRunning((n) => n + 1)}>{running ? "Run again" : "Start a run"}</button>
        </div>
        {runs.length > 0 && (
          <table className="scores" style={{ marginTop: 14 }}>
            <tbody>
              {runs.slice(-6).map((r, i) => <tr key={i}><td>{new Date(r.at).toLocaleTimeString()}</td><td>{r.lang}</td><td><b>{r.srt.toFixed(1)} dB</b></td><td>{r.srt > DIN_CUTOFF ? "refer" : "pass"}</td></tr>)}
            </tbody>
          </table>
        )}
        {diff != null && <p style={{ marginTop: 10 }}>Last two runs differ by <b>{diff.toFixed(1)} dB</b> {diff <= 2 ? "(good agreement)" : "(more than 2 dB: check earphones and room noise)"}.</p>}
      </div>
      {running > 0 && (
        <Hearing key={running} s={{ lang, person: { earphones: true }, antiphasic: false }} p={pack(lang)} mode={mode} setMode={setMode} next={() => {}} onFinish={done} />
      )}
    </div>
  );
}
