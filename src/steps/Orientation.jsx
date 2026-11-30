// ICOPE orientation: the day and the place. The elder answers by voice; the helper, who knows the truth, marks it.
import { useState } from "react";
import { CalendarDays, MapPin } from "lucide-react";
import Prompt from "../ui/Prompt.jsx";
import VoiceBox from "../ui/VoiceBox.jsx";
import { Chip } from "../ui/kit.jsx";
import { StepHead } from "./parts.jsx";
import { answer } from "../store/session.js";
import { english } from "../lib/i18n.js";

const ITEMS = [
  { field: "day", key: "orientationDay", icon: CalendarDays, hint: () => `Today is ${new Date().toLocaleDateString("en-IN", { weekday: "long" })}`, full: null },
  { field: "place", key: "orientationPlace", icon: MapPin, hint: () => "Any real local place counts", full: "Any correct village, town, area or landmark counts." },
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
    <div key={i} className="step step-orient">
      <StepHead icon={item.icon}>
        <Prompt code={s.lang} k={item.key} text={p.prompts[item.key]} en={english.prompts[item.key]} onDone={() => setArmed(true)} />
      </StepHead>
      {heard === null ? (
        <VoiceBox code={s.lang} kind="free" mode={mode} onModeChange={setMode} armed={armed} onAnswer={(t) => setHeard(t || "")} />
      ) : (
        <div className="orient-check">
          <div className="quote">
            <span className="meta">They said</span>
            <p lang={s.lang}>{heard || "(no answer)"}</p>
          </div>
          <Chip icon={item.icon} tone="haldi" className="orient-hint"><span title={item.full || undefined}>{item.hint()}</span></Chip>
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
