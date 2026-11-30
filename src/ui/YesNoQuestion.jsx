// One spoken yes/no question: say it, listen, understand yes / no / don't know, ask again if unclear.
// In tap mode the answer tiles come first (they are the whole answer); with voice they sit under the voice box.
import { useState } from "react";
import Prompt from "./Prompt.jsx";
import VoiceBox, { YesNoButtons } from "./VoiceBox.jsx";
import { Notice } from "./kit.jsx";
import { yesNo } from "../core/parse.js";
import { say } from "../voice/speaker.js";
import { bcp } from "../lib/i18n.js";

export default function YesNoQuestion({ code, p, k, text, en, mode, setMode, onPick, note }) {
  const [armed, setArmed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [unclear, setUnclear] = useState("");

  const onAnswer = async (heard) => {
    const v = yesNo(heard, p.yes, p.no);
    if (v || /pata|मालूम|know|ಗೊತ್ತಿಲ್ಲ|தெரியாது/i.test(heard)) { onPick(v, heard); return; }
    setUnclear(heard || "(nothing)");
    setArmed(false);
    if (attempt >= 1) return; // asked twice: now the helper taps the answer
    await say({ code, key: "yesNoHint", text: p.prompts.yesNoHint, bcp: bcp(code) });
    setAttempt((a) => a + 1);
    setArmed(true);
  };

  const tiles = <YesNoButtons ui={p.ui} onPick={(v) => onPick(v, "tap")} />;
  return (
    <div className="yn">
      <Prompt code={code} k={k} text={text} en={en} onDone={() => setArmed(true)} />
      {mode === "tap" && tiles}
      <VoiceBox key={attempt} code={code} kind="yesno" mode={mode} onModeChange={setMode} armed={armed} onAnswer={onAnswer} />
      {unclear && <Notice>Heard “{unclear}”. {attempt >= 1 && !armed ? "Tap the answer." : "Asking again."}</Notice>}
      {mode !== "tap" && tiles}
      {note && <Notice>{note}</Notice>}
    </div>
  );
}
