// Delayed recall of the ten words, a few minutes after the last trial.
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import Prompt from "../ui/Prompt.jsx";
import VoiceBox from "../ui/VoiceBox.jsx";
import { BigAction, Dots } from "../ui/kit.jsx";
import { StepHead } from "./parts.jsx";
import { matchWords } from "../core/parse.js";
import { answer } from "../store/session.js";
import { english } from "../lib/i18n.js";
import { wordsFor } from "./Words.jsx";

export default function Delayed({ s, p, next, mode, setMode }) {
  const { list } = wordsFor(s, p);
  const [armed, setArmed] = useState(false);
  const [n, setN] = useState(null);

  const onAnswer = (text) => {
    const k = matchWords(text, list).size;
    answer({ delayed: k, delayedText: text });
    setN(k);
  };

  return (
    <div className="step step-recall">
      <StepHead icon={RotateCcw}>
        <Prompt code={s.lang} k="delayedIntro" text={p.prompts.delayedIntro} en={english.prompts.delayedIntro} onDone={() => setArmed(true)} />
      </StepHead>
      {n === null ? (
        <VoiceBox code={s.lang} kind="words" mode={mode} onModeChange={setMode} armed={armed} onAnswer={onAnswer} words={list} />
      ) : (
        <div className="scorecard">
          <div className="bigscore" role="img" aria-label={`${n} of 10 words remembered`}>
            <b>{n}</b><span>/ 10</span>
          </div>
          <Dots total={10} on={n} label={`${n} of 10`} />
          <BigAction label="Next" onClick={next} />
        </div>
      )}
    </div>
  );
}
