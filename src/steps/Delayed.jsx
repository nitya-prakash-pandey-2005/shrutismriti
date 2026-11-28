// Delayed recall of the ten words, a few minutes after the last trial.
import { useState } from "react";
import Prompt from "../ui/Prompt.jsx";
import VoiceBox from "../ui/VoiceBox.jsx";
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
    <div>
      <Prompt code={s.lang} k="delayedIntro" text={p.prompts.delayedIntro} en={english.prompts.delayedIntro} onDone={() => setArmed(true)} />
      {n === null ? (
        <VoiceBox code={s.lang} kind="words" mode={mode} onModeChange={setMode} armed={armed} onAnswer={onAnswer} words={list} />
      ) : (
        <div className="panel">
          <p>Words remembered: <b>{n}</b> of 10</p>
          <button type="button" className="btn" onClick={next}>Next</button>
        </div>
      )}
    </div>
  );
}
