// Runs the check one step at a time. Progress survives a page reload.
import { useEffect, useLayoutEffect, useState } from "react";
import { Ear, Mic, OctagonX } from "lucide-react";
import { useSession, setStep, getSession, setSession, clearSession } from "../store/session.js";
import { saveCheck, lastCheckFor } from "../store/db.js";
import { summarise } from "../lib/summary.js";
import { pack } from "../lib/i18n.js";
import { go } from "../lib/router.js";
import { voiceProfile, VOICE_REASONS } from "../core/voiceprofile.js";
import { setVoiceProfile } from "../voice/speaker.js";
import Rail, { STEPS } from "../ui/Rail.jsx";
import { Empty, BigAction, Loading } from "../ui/kit.jsx";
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
  const vp = voiceProfile(s);
  // Layout effect: set before any prompt in this render starts speaking (prompts speak in passive effects).
  useLayoutEffect(() => { setVoiceProfile(vp); }, [vp.rate, vp.gain]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => setVoiceProfile(), []);
  // A new step starts at the top of the page (instant when the person prefers reduced motion).
  const step = s?.step;
  // This parent effect runs after the Prompt's own scroll-into-view, so the rail strip stays visible.
  useEffect(() => {
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  }, [step]);
  if (!s) {
    return (
      <section className="screen narrow">
        <Empty icon={Mic} title="No check in progress" action={<BigAction icon={Mic} label="Start a check" onClick={() => go("/setup")} />} />
      </section>
    );
  }
  const p = pack(s.lang);
  const setMode = (voice) => setSession({ ...getSession(), voice });
  const setAdapt = (on) => setSession({ ...getSession(), voiceAdapt: on });
  const finish = async () => { setSaving(true); await finishCheck(); };
  const next = () => (s.step + 1 >= STEPS.length ? finish() : setStep(s.step + 1));
  const View = VIEWS[STEPS[s.step].id];

  return (
    <div className="check">
      <Rail session={s} adapted={vp.adapted} onAdapt={setAdapt} />
      <section className={`panel stage${vp.adapted ? " adapted" : ""}`}>
        <p className="sr-only" role="status">{STEPS[s.step].label}</p>
        {vp.adapted && STEPS[s.step].id !== "hearing" && (
          <div className="adaptnote noprint">
            <Ear size={22} aria-hidden="true" />
            <span className="grow" title={`Speaking slower and louder, with larger words, because ${VOICE_REASONS[vp.reason]}.`}>
              Slower, louder voice on
              <span className="sr-only">: {VOICE_REASONS[vp.reason]}</span>
            </span>
            <button type="button" className="btn quiet small" onClick={() => setAdapt(false)}>Use the normal voice</button>
          </div>
        )}
        {saving ? <Loading label="Saving" /> : (
          <View key={s.step} s={s} p={p} next={next} finish={finish} mode={s.voice} setMode={setMode} demo={Boolean(s.demo)} />
        )}
        <div className="stopwrap noprint">
          <button type="button" className="btn quiet stop" onClick={() => { if (window.confirm("Stop this check? Nothing will be saved.")) { clearSession(); go("/"); } }}><OctagonX size={20} aria-hidden="true" />Stop the check</button>
        </div>
      </section>
    </div>
  );
}
