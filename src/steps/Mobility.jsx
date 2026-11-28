// ICOPE chair rise: stand up and sit down five times without using the arms. Over 14 seconds needs care.
import { useEffect, useRef, useState } from "react";
import Prompt from "../ui/Prompt.jsx";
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
    <div>
      <Prompt code={s.lang} k="chairIntro" text={p.prompts.chairIntro} en={english.prompts.chairIntro} />
      <p className="warnnote">Safety: use a firm chair against a wall and stand close by. Skip this if they cannot stand safely.</p>
      <div className="panel">
        <div className="count" aria-live="off">{secs.toFixed(1)}s</div>
        <p className="muted small">Five times up and down. More than 14 seconds is a sign to look at mobility.</p>
        <div className="row">
          {phase === "ready" && <><button type="button" className="btn" onClick={start}>Start</button><button type="button" className="btn ghost" onClick={skip}>Not safe to try</button></>}
          {phase === "timing" && <button type="button" className="btn" onClick={stop}>Done: fifth time seated</button>}
          {phase === "done" && <><button type="button" className="btn" onClick={next}>Next</button><button type="button" className="btn ghost" onClick={() => setPhase("ready")}>Time it again</button></>}
        </div>
      </div>
    </div>
  );
}
