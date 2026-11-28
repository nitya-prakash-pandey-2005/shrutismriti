// ICOPE orientation: the day and the place. The elder answers by voice; the helper, who knows the truth, marks it.
import { useState } from "react";
import Prompt from "../ui/Prompt.jsx";
import VoiceBox from "../ui/VoiceBox.jsx";
import { answer } from "../store/session.js";
import { english } from "../lib/i18n.js";

const ITEMS = [
  { field: "day", key: "orientationDay", hint: () => `Today is ${new Date().toLocaleDateString("en-IN", { weekday: "long" })}.` },
  { field: "place", key: "orientationPlace", hint: () => "Any correct village, town, area or landmark counts." },
];

export default function Orientation({ s, p, next, mode, setMode }) {
  const [i, setI] = useState(0);
  const [armed, setArmed] = useState(false);
  const [heard, setHeard] = useState(null);
  const [marks, setMarks] = useState({});
  const item = ITEMS[i];

  const mark = (v) => {
    const m = { ...marks, [item.field]: v };
    setMarks(m);
    if (i + 1 < ITEMS.length) { setI(i + 1); setHeard(null); setArmed(false); }
    else { answer({ orientation: m }); next(); }
  };

  return (
    <div key={i}>
      <Prompt code={s.lang} k={item.key} text={p.prompts[item.key]} en={english.prompts[item.key]} onDone={() => setArmed(true)} />
      {heard === null ? (
        <VoiceBox code={s.lang} kind="free" mode={mode} onModeChange={setMode} armed={armed} onAnswer={(t) => setHeard(t || "")} />
      ) : (
        <div className="panel">
          <p className="muted small">They said</p>
          <p style={{ fontSize: "var(--t-xl)" }} lang={s.lang}>{heard || "(no answer)"}</p>
          <p className="stepnote">{item.hint()} Is the answer right?</p>
          <div className="yesno">
            <button type="button" className="yes" onClick={() => mark(true)}>Right</button>
            <button type="button" className="no" onClick={() => mark(false)}>Wrong</button>
            <button type="button" className="dk" onClick={() => mark(null)}>No answer</button>
          </div>
        </div>
      )}
    </div>
  );
}
