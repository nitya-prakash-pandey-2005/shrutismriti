// Runs the check one step at a time. Progress survives a page reload.
import { useState } from "react";
import { useSession, setStep, getSession, setSession, clearSession } from "../store/session.js";
import { saveCheck, lastCheckFor } from "../store/db.js";
import { summarise } from "../lib/summary.js";
import { pack } from "../lib/i18n.js";
import { go } from "../lib/router.js";
import Rail, { STEPS } from "../ui/Rail.jsx";
import Consent from "../steps/Consent.jsx";
import Hearing from "../steps/Hearing.jsx";
import Words from "../steps/Words.jsx";
import Animals from "../steps/Animals.jsx";
import Orientation from "../steps/Orientation.jsx";
import Delayed from "../steps/Delayed.jsx";
import Questions from "../steps/Questions.jsx";
import Mobility from "../steps/Mobility.jsx";
import Family from "../steps/Family.jsx";

const VIEWS = { consent: Consent, hearing: Hearing, words: Words, animals: Animals, orientation: Orientation, delayed: Delayed, questions: Questions, mobility: Mobility, family: Family };

export async function finishCheck() {
  const s = getSession();
  if (!s) return;
  const prev = await lastCheckFor(s.person, s.id);
  const summary = summarise(s, prev?.summary ? { animals: prev.summary.scores.animals, delayed: prev.summary.scores.delayed } : null);
  const check = { ...s, finishedAt: new Date().toISOString(), summary, previousId: prev?.id ?? null };
  await saveCheck(check);
  clearSession();
  go(`/result/${check.id}`);
}

export default function Check() {
  const s = useSession();
  const [saving, setSaving] = useState(false);
  if (!s) {
    return (
      <div className="panel">
        <h2>No check in progress</h2>
        <p>Start a new check from the beginning.</p>
        <button type="button" className="btn" onClick={() => go("/setup")}>Start a check</button>
      </div>
    );
  }
  const p = pack(s.lang);
  const setMode = (voice) => setSession({ ...getSession(), voice });
  const finish = async () => { setSaving(true); await finishCheck(); };
  const next = () => (s.step + 1 >= STEPS.length ? finish() : setStep(s.step + 1));
  const View = VIEWS[STEPS[s.step].id];

  return (
    <div className="check">
      <Rail session={s} />
      <section className="stage" aria-live="polite">
        {saving ? <p className="lede">Saving the result on this phone…</p> : (
          <View key={s.step} s={s} p={p} next={next} finish={finish} mode={s.voice} setMode={setMode} demo={Boolean(s.demo)} />
        )}
        <div className="row noprint" style={{ marginTop: 28 }}>
          <button type="button" className="btn quiet small" onClick={() => { if (window.confirm("Stop this check? Nothing will be saved.")) { clearSession(); go("/"); } }}>Stop the check</button>
        </div>
      </section>
    </div>
  );
}
