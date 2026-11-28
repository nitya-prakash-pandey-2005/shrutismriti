// Digits-in-noise: play three digits in noise, the elder says them back, the level adapts every round.
import { useEffect, useRef, useState } from "react";
import Prompt from "../ui/Prompt.jsx";
import VoiceBox from "../ui/VoiceBox.jsx";
import Staircase from "../ui/Staircase.jsx";
import { createDin, makeTriplets, dinRefer, DIN_CUTOFF } from "../core/din.js";
import { parseDigits } from "../core/parse.js";
import { DinPlayer } from "../audio/din-player.js";
import { answer } from "../store/session.js";
import { english } from "../lib/i18n.js";

export default function Hearing({ s, p, next, mode, setMode, demo = false, onFinish }) {
  const trials = demo ? 8 : 24;
  const din = useRef(createDin({ trials }));
  const triplets = useRef(makeTriplets(trials));
  const player = useRef(new DinPlayer());
  const [voiceCode, setVoiceCode] = useState(undefined);
  const [earphones, setEarphones] = useState(Boolean(s.person?.earphones));
  const [phase, setPhase] = useState("intro"); // intro, run, done
  const [history, setHistory] = useState([]);
  const [armed, setArmed] = useState(false);
  const [round, setRound] = useState(0);
  const [lastHeard, setLastHeard] = useState("");
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    player.current.load(s.lang).then((c) => alive.current && setVoiceCode(c));
    return () => { alive.current = false; };
  }, [s.lang]);

  const playRound = async () => {
    setArmed(false);
    const t = triplets.current[din.current.trial];
    await player.current.play(t, din.current.snr, { antiphasic: Boolean(s.antiphasic) });
    if (!alive.current) return;
    setRound((r) => r + 1);
    setArmed(true);
  };

  const start = () => { setPhase("run"); playRound(); };

  const onAnswer = (text) => {
    if (phase !== "run" || !armed) return;
    const t = triplets.current[din.current.trial];
    const got = parseDigits(text, p.digits);
    setLastHeard(got.length ? got.join(" ") : "–");
    const correct = got.length >= 3 && got.slice(0, 3).every((d, i) => d === t[i]);
    din.current.answer(correct);
    setHistory([...din.current.history]);
    if (din.current.done) {
      setArmed(false);
      const srt = din.current.srt();
      const result = { srt, refer: dinRefer(srt), history: din.current.history, voiceCode, antiphasic: Boolean(s.antiphasic), demo };
      if (onFinish) onFinish(result); else answer({ din: result });
      setPhase("done");
    } else {
      playRound();
    }
  };

  const skip = () => { answer({ din: null }); next(); };

  if (voiceCode === null) {
    return (
      <div>
        <h2>Hearing check not available</h2>
        <p className="warnnote">The recorded numbers for this language are missing, so the hearing check cannot run here.</p>
        <button type="button" className="btn" onClick={skip}>Continue without it</button>
      </div>
    );
  }

  if (!earphones) {
    return (
      <div>
        <h2>Earphones needed</h2>
        <p className="lede">The hearing check plays numbers in background noise. It is only reliable with wired or Bluetooth earphones, at a comfortable volume.</p>
        <div className="row">
          <button type="button" className="btn" onClick={() => setEarphones(true)}>Earphones are on</button>
          <button type="button" className="btn ghost" onClick={skip}>Skip the hearing check</button>
        </div>
      </div>
    );
  }

  const srt = phase === "done" ? din.current.srt() : null;
  return (
    <div>
      <Prompt code={s.lang} k="hearingIntro" text={p.prompts.hearingIntro} en={english.prompts.hearingIntro} autoplay={phase === "intro"} />
      {voiceCode && voiceCode !== s.lang && <p className="warnnote">Numbers are spoken in {voiceCode === "hi" ? "Hindi" : "English"} because this language has no recorded numbers yet.</p>}
      {demo && <p className="warnnote">Demo length: {trials} rounds. Not valid for screening; the real check uses 24.</p>}
      <Staircase history={history} current={phase === "run" ? din.current.snr : null} srt={srt} trials={trials} />

      {phase === "intro" && (
        <div className="row">
          <button type="button" className="btn" disabled={voiceCode === undefined} onClick={start}>{voiceCode === undefined ? "Loading the numbers…" : "Start the hearing check"}</button>
          <button type="button" className="btn ghost" onClick={skip}>Skip</button>
        </div>
      )}

      {phase === "run" && (
        <>
          <p className="triplet-status" aria-live="polite">Round {Math.min(round, trials)} of {trials}. {armed ? "Say the three numbers." : "Listen…"} {lastHeard && <span className="muted">Last heard: {lastHeard}</span>}</p>
          <VoiceBox key={round} code={s.lang} kind="digits" mode={mode} onModeChange={setMode} armed={armed} onAnswer={onAnswer} disabled={!armed} isComplete={(t) => parseDigits(t, p.digits).length >= 3} />
        </>
      )}

      {phase === "done" && (
        <div className="panel">
          <h3>{dinRefer(srt) ? "Hearing needs a check" : "Hearing in noise looks fine"}</h3>
          <p>Speech reception threshold: <b>{srt.toFixed(1)} dB</b> (referral if above {DIN_CUTOFF} dB).</p>
          <button type="button" className="btn" onClick={next}>Next</button>
        </div>
      )}
    </div>
  );
}
