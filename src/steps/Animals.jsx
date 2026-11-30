// 60 seconds of animal naming in any mix of languages. Chips appear as animals are heard;
// the same animal in two languages merges into one chip.
import { useEffect, useMemo, useRef, useState } from "react";
import { Flag, PawPrint, Play, Repeat } from "lucide-react";
import Prompt from "../ui/Prompt.jsx";
import VoiceBox from "../ui/VoiceBox.jsx";
import { BigAction, Chip, IconTile, Loading } from "../ui/kit.jsx";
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
  const r = 44, c = 2 * Math.PI * r;
  const running = phase === "run";
  return (
    <div className="step step-animals">
      <div className={`stephead${phase === "intro" ? "" : " gone"}`}>
        <IconTile icon={PawPrint} tone="accent" size="lg" />
        <div className="stephead-main">
          <Prompt code={s.lang} k="animalsIntro" text={p.prompts.animalsIntro} en={english.prompts.animalsIntro} autoplay={phase === "intro"} onDone={() => phase === "intro" && setPhase("run")} />
        </div>
      </div>
      {phase === "intro" && <BigAction icon={Play} label="Start the minute" onClick={() => setPhase("run")} />}

      {phase !== "intro" && (
        <>
          <div className={`timer${running ? " running" : ""}`}>
            {running && (
              <div className="ring" role="timer" aria-label={`${left} seconds left`}>
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r={r} fill="none" stroke="var(--line-2)" strokeWidth="8" />
                  <circle cx="50" cy="50" r={r} fill="none" stroke="var(--haldi)" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={c} strokeDashoffset={c * (1 - left / SECONDS)} transform="rotate(-90 50 50)" />
                </svg>
                <b aria-live="off">{left}</b>
              </div>
            )}
            <div className="animal-count" aria-live="polite">
              <PawPrint size={36} aria-hidden="true" />
              <div className="count">{shown.count}</div>
            </div>
          </div>

          {running && <BigAction icon={Flag} variant="ghost" label="They have finished" onClick={() => box.current?.finish(undefined, { graceMs: 6000 })} />}

          <div className="chips" aria-label="Animals heard">
            {shown.unique.map((id) => (
              <span className="chip" key={id} lang={s.lang}>
                {shown.firstSaid?.[id] ?? id}
                {shown.firstSaid?.[id] && shown.firstSaid[id] !== nameOf(p.animals, id) && <small>{nameOf(p.animals, id)}</small>}
              </span>
            ))}
          </div>
          {shown.merged > 0 && <Chip icon={Repeat} tone="muted" className="merge-chip"><span title="Said again in another language, counted once">{shown.merged} repeats counted once</span></Chip>}
        </>
      )}

      {running && <VoiceBox ref={box} code={s.lang} kind="animals" mode={mode} onModeChange={setMode} armed listenMs={SECONDS * 1000 + 500} onPartial={setText} onAnswer={onAnswer} />}
      {phase === "scoring" && <Loading label="Counting" />}
      {phase === "done" && <BigAction label="Next" onClick={next} />}
    </div>
  );
}
