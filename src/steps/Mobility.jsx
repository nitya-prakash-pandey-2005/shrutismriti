// ICOPE chair rise: stand up and sit down five times without using the arms. Over 14 seconds needs care.
import { useEffect, useRef, useState } from "react";
import { Armchair, Check, Play, RotateCcw, SkipForward } from "lucide-react";
import Prompt from "../ui/Prompt.jsx";
import { BigAction, InfoDisclosure, Notice } from "../ui/kit.jsx";
import { StepHead, StepActions } from "./parts.jsx";
import { answer } from "../store/session.js";
import { say } from "../voice/speaker.js";
import { bcp, english } from "../lib/i18n.js";

export default function Mobility({ s, p, next }) {
  const [phase, setPhase] = useState("ready"); // ready, timing, done
  const [secs, setSecs] = useState(0);
  const t0 = useRef(0);

  useEffect(() => {
    if (phase !== "timing") return undefined;
    const t = setInterval(() => setSecs((Date.now() - t0.current) / 1000), 100);
    return () => clearInterval(t);
  }, [phase]);

  const start = () => {
    say({ code: s.lang, text: p.ui.start, bcp: bcp(s.lang) });
    t0.current = Date.now();
    setSecs(0);
    setPhase("timing");
  };
  const stop = () => {
    const v = (Date.now() - t0.current) / 1000;
    setSecs(v);
    answer({ chairRiseSeconds: Math.round(v * 10) / 10 });
    setPhase("done");
  };
  const skip = () => { answer({ chairRiseSeconds: null }); next(); };

  return (
    <div className="step step-chair">
      <StepHead icon={Armchair}>
        <Prompt code={s.lang} k="chairIntro" text={p.prompts.chairIntro} en={english.prompts.chairIntro} />
      </StepHead>
      <Notice tone="warn">Firm chair against a wall. Stay close.</Notice>
      <div className={`chair-timer${phase === "timing" ? " running" : ""}${phase === "done" ? " done" : ""}`} role="timer" aria-live="off">
        <b>{secs.toFixed(1)}</b><span>s</span>
      </div>
      <StepActions className="chair-actions">
        {phase === "ready" && (
          <>
            <BigAction icon={Play} label="Start" onClick={start} />
            <BigAction icon={SkipForward} variant="ghost" label="Not safe to try" onClick={skip} />
          </>
        )}
        {phase === "timing" && <BigAction icon={Check} className="xl" label="Done: fifth time seated" onClick={stop} />}
        {phase === "done" && (
          <>
            <BigAction label="Next" onClick={next} />
            <BigAction icon={RotateCcw} variant="ghost" label="Time it again" onClick={() => setPhase("ready")} />
          </>
        )}
      </StepActions>
      <InfoDisclosure label="What is timed?">
        <p>Standing up and sitting down five times. More than 14 seconds is a sign to look at mobility.</p>
        <p>Safety: use a firm chair against a wall and stand close by. Skip this if they cannot stand safely.</p>
      </InfoDisclosure>
    </div>
  );
}
