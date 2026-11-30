// Digits-in-noise: play three digits in noise, the elder says them back, the level adapts every round.
import { useEffect, useRef, useState } from "react";
import { Ear, Headphones, Mic, Play, SkipForward, Volume2 } from "lucide-react";
import Prompt from "../ui/Prompt.jsx";
import VoiceBox from "../ui/VoiceBox.jsx";
import Staircase from "../ui/Staircase.jsx";
import { Icon, BigAction, Chip, IconTile, InfoDisclosure, Notice, StepProgress } from "../ui/kit.jsx";
import { StepActions } from "./parts.jsx";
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
  const [wide] = useState(() => typeof window === "undefined" || window.innerWidth >= 700);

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
    setLastHeard(got.length ? got.join(" ") : "nothing");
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
      <div className="step step-hearing">
        <IconTile icon={Ear} tone="warn" size="lg" />
        <h2>Hearing check not available</h2>
        <Notice tone="warn">The recorded numbers for this language are missing, so the hearing check cannot run here.</Notice>
        <BigAction icon={SkipForward} label="Continue without it" onClick={skip} />
      </div>
    );
  }

  if (!earphones) {
    return (
      <div className="step step-hearing step-gate">
        <span className="gate-icon" aria-hidden="true"><Icon as={Headphones} size="xl" /></span>
        <h2>Earphones on?</h2>
        <p className="lede">Wired or Bluetooth, comfortable volume.</p>
        <StepActions className="stacked">
          <BigAction icon={Headphones} label="Earphones are on" onClick={() => setEarphones(true)} />
          <BigAction icon={SkipForward} variant="ghost" label="Skip the hearing check" onClick={skip} />
        </StepActions>
      </div>
    );
  }

  const srt = phase === "done" ? din.current.srt() : null;
  const refer = srt != null && dinRefer(srt);
  const sayRound = Math.min(armed ? round : round + 1, trials);
  return (
    <div className={`step step-hearing is-${phase}`}>
      <div className={`stephead${phase === "intro" ? "" : " gone"}`}>
        <IconTile icon={Ear} tone="accent" size="lg" />
        <div className="stephead-main">
          <Prompt code={s.lang} k="hearingIntro" text={p.prompts.hearingIntro} en={english.prompts.hearingIntro} autoplay={phase === "intro"} />
        </div>
      </div>
      {voiceCode && voiceCode !== s.lang && <Notice tone="warn">Numbers are spoken in {voiceCode === "hi" ? "Hindi" : "English"}: no recording in this language yet.</Notice>}
      {demo && <Notice tone="warn">Demo: {trials} rounds, not valid for screening. The real check has 24.</Notice>}

      {phase === "intro" && (
        <StepActions>
          <BigAction icon={Play} disabled={voiceCode === undefined} label={voiceCode === undefined ? "Loading the numbers…" : "Start the hearing check"} onClick={start} />
          <BigAction variant="ghost" label="Skip" onClick={skip} />
        </StepActions>
      )}

      {phase === "run" && (
        <div className="hear-status" aria-live="polite">
          <StepProgress value={sayRound} total={trials} label="Round" />
          <div className="hear-state">
            {armed
              ? <Chip icon={Mic} tone="haldi" className="hear-chip">Say 3 numbers</Chip>
              : <Chip icon={Volume2} tone="accent" className="hear-chip playing">Listen</Chip>}
            {lastHeard && <span className="meta">Heard {lastHeard}</span>}
          </div>
        </div>
      )}
      {phase === "run" && (
        <VoiceBox key={round} code={s.lang} kind="digits" mode={mode} onModeChange={setMode} armed={armed} onAnswer={onAnswer} disabled={!armed} isComplete={(t) => parseDigits(t, p.digits).length >= 3} />
      )}

      {phase === "done" && (
        <div className="panel hear-done">
          <IconTile icon={Ear} tone={refer ? "warn" : "ok"} size="lg" />
          <h3>{refer ? "Hearing needs a check" : "Hearing in noise looks fine"}</h3>
          <div className="hear-score">
            <Chip tone={refer ? "warn" : "ok"} className="hear-chip">{srt.toFixed(1)} dB</Chip>
            <span className="meta">Refer above {DIN_CUTOFF} dB</span>
          </div>
          <BigAction label="Next" onClick={next} />
        </div>
      )}

      {phase !== "intro" && (
        <InfoDisclosure label="Hearing chart" className="stairinfo" open={wide}>
          <Staircase history={history} current={phase === "run" ? din.current.snr : null} srt={srt} trials={trials} />
        </InfoDisclosure>
      )}
    </div>
  );
}
