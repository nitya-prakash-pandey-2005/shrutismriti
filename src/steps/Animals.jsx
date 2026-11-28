// 60 seconds of animal naming in any mix of languages. Chips appear as animals are heard;
// the same animal in two languages merges into one chip.
import { useEffect, useMemo, useRef, useState } from "react";
import Prompt from "../ui/Prompt.jsx";
import VoiceBox from "../ui/VoiceBox.jsx";
import { scoreAnimals } from "../core/animals.js";
import { answer } from "../store/session.js";
import { english } from "../lib/i18n.js";
import { health } from "../lib/health.js";

const SECONDS = 60;
const nameOf = (lexicon, id) => lexicon.find((a) => a.id === id)?.forms[0] ?? id.replace(/_/g, " ");

export default function Animals({ s, p, next, mode, setMode }) {
  const [phase, setPhase] = useState("intro"); // intro, run, scoring, done
  const [text, setText] = useState("");
  const [left, setLeft] = useState(SECONDS);
  const [final, setFinal] = useState(null);
  const box = useRef(null);
  const live = useMemo(() => scoreAnimals(text, p.animals), [text, p.animals]);

  useEffect(() => {
    if (phase !== "run") return undefined;
    const started = Date.now();
    const t = setInterval(() => {
      const l = Math.max(0, SECONDS - Math.floor((Date.now() - started) / 1000));
      setLeft(l);
      if (l === 0) { clearInterval(t); box.current?.finish(undefined, { graceMs: 6000 }); }
    }, 250);
    return () => clearInterval(t);
  }, [phase]);

  const onAnswer = async (said) => {
    setPhase("scoring");
    let result = scoreAnimals(said, p.animals);
    const h = await health();
    if (h.llm && result.intrusions.length) {
      try {
        const res = await fetch("/api/animal-map", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ words: result.intrusions.slice(0, 20), lang: s.lang }) });
        const { map } = await res.json();
        if (map && Object.keys(map).length) result = scoreAnimals(said, p.animals, map);
      } catch { /* the helper is optional */ }
    }
    answer({ animals: { text: said, count: result.count, unique: result.unique, merged: result.merged, repeats: result.repeats, intrusions: result.intrusions, switches: result.switches } });
    setFinal(result);
    setPhase("done");
  };

  const shown = final ?? live;
  const r = 30, c = 2 * Math.PI * r;
  return (
    <div>
      <Prompt code={s.lang} k="animalsIntro" text={p.prompts.animalsIntro} en={english.prompts.animalsIntro} autoplay={phase === "intro"} onDone={() => phase === "intro" && setPhase("run")} />
      {phase === "intro" && <button type="button" className="btn" onClick={() => setPhase("run")}>Start the minute</button>}

      {phase !== "intro" && (
        <>
          <div className="timer">
            <svg viewBox="0 0 72 72" aria-hidden="true">
              <circle cx="36" cy="36" r={r} fill="none" stroke="var(--line)" strokeWidth="6" />
              <circle cx="36" cy="36" r={r} fill="none" stroke="var(--indigo)" strokeWidth="6" strokeLinecap="round"
                strokeDasharray={c} strokeDashoffset={c * (1 - left / SECONDS)} transform="rotate(-90 36 36)" />
            </svg>
            <div>
              <b aria-live="off">{left}s</b>
              <div className="muted small">{phase === "run" ? "Any animal, any language" : "Time is up"}</div>
            </div>
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <div className="count" aria-live="polite">{shown.count}</div>
              <div className="muted small">different animals</div>
            </div>
          </div>
          <div className="chips" aria-label="Animals heard">
            {shown.unique.map((id) => (
              <span className="chip" key={id} lang={s.lang}>
                {shown.firstSaid?.[id] ?? id}
                {shown.firstSaid?.[id] && shown.firstSaid[id] !== nameOf(p.animals, id) && <small>{nameOf(p.animals, id)}</small>}
              </span>
            ))}
          </div>
          {shown.merged > 0 && <p className="muted small" style={{ marginTop: 8 }}>{shown.merged} said again in another language, counted once.</p>}
        </>
      )}

      {phase === "run" && (
        <div style={{ marginTop: 16 }}>
          <VoiceBox ref={box} code={s.lang} kind="animals" mode={mode} onModeChange={setMode} armed listenMs={SECONDS * 1000 + 500} onPartial={setText} onAnswer={onAnswer} />
          <button type="button" className="btn quiet small" style={{ marginTop: 10 }} onClick={() => box.current?.finish(undefined, { graceMs: 6000 })}>They have finished</button>
        </div>
      )}
      {phase === "scoring" && <p className="muted">Counting…</p>}
      {phase === "done" && (
        <div className="row" style={{ marginTop: 16 }}>
          <button type="button" className="btn" onClick={next}>Next</button>
        </div>
      )}
    </div>
  );
}
