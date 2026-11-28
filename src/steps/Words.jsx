// 10/66 word list: hear ten words, say them back. Three trials, same words in a fixed new order each time.
import { useEffect, useState } from "react";
import Prompt from "../ui/Prompt.jsx";
import VoiceBox from "../ui/VoiceBox.jsx";
import { matchWords } from "../core/parse.js";
import { say, stopSpeaking } from "../voice/speaker.js";
import { answer } from "../store/session.js";
import { bcp, english } from "../lib/i18n.js";

export const wordsFor = (s, p) => (s.wordList === "alt" ? { list: p.altWordList, orders: p.altTrialOrders } : { list: p.wordList, orders: p.trialOrders });

export default function Words({ s, p, next, mode, setMode }) {
  const { list, orders } = wordsFor(s, p);
  const [trial, setTrial] = useState(0);
  const [phase, setPhase] = useState("intro"); // intro, presenting, recall, scored
  const [shown, setShown] = useState(0);
  const [armed, setArmed] = useState(false);
  const [scores, setScores] = useState([]);

  // The words are presented only after the intro prompt has gone, so nothing can cut off the first word.
  useEffect(() => {
    if (phase !== "presenting") return undefined;
    let cancelled = false;
    const owner = {};
    (async () => {
      for (let i = 0; i < orders[trial].length; i++) {
        if (cancelled) return;
        const w = list.find((x) => x.id === orders[trial][i]);
        setShown(i + 1);
        const t0 = Date.now();
        await say({ code: s.lang, key: `w_${w.id}`, text: w.forms[0], bcp: bcp(s.lang), id: owner });
        await new Promise((r) => setTimeout(r, Math.max(300, 2000 - (Date.now() - t0))));
      }
      if (cancelled) return;
      setPhase("recall");
      await say({ code: s.lang, key: "wordsRecall", text: p.prompts.wordsRecall, bcp: bcp(s.lang), id: owner });
      if (!cancelled) setArmed(true);
    })();
    return () => { cancelled = true; stopSpeaking(owner); };
  }, [phase, trial]); // eslint-disable-line react-hooks/exhaustive-deps

  const onAnswer = (text) => {
    const n = matchWords(text, list).size;
    const nextScores = [...scores, n];
    setScores(nextScores);
    setArmed(false);
    answer({ trials: nextScores, wordTexts: [...(s.answers.wordTexts || []), text] });
    if (trial < 2) { setTrial(trial + 1); setPhase("intro"); setShown(0); }
    else setPhase("scored");
  };

  const introKey = trial === 0 ? "wordsIntro" : "wordsAgain";
  return (
    <div>
      {phase === "intro" && (
        <>
          <Prompt key={trial} code={s.lang} k={introKey} text={p.prompts[introKey]} en={english.prompts[introKey]} onDone={() => setPhase("presenting")} />
          <button type="button" className="btn ghost small" onClick={() => setPhase("presenting")}>Start the words</button>
        </>
      )}
      <p className="stepnote" style={{ marginTop: 14 }}>Trial {trial + 1} of 3. The words are only spoken, never shown, so reading does not help.</p>
      {phase === "presenting" && (
        <div className="panel" aria-live="polite">
          <h3>Listening to the words</h3>
          <div className="row" aria-label={`${shown} of 10 words spoken`}>
            {Array.from({ length: 10 }, (_, i) => <span key={i} style={{ width: 22, height: 22, borderRadius: "50%", background: i < shown ? "var(--indigo)" : "var(--line)" }} />)}
          </div>
        </div>
      )}
      {phase === "recall" && (
        <>
          <Prompt code={s.lang} k="wordsRecall" text={p.prompts.wordsRecall} en={english.prompts.wordsRecall} autoplay={false} />
          <VoiceBox key={trial} code={s.lang} kind="words" mode={mode} onModeChange={setMode} armed={armed} onAnswer={onAnswer} words={list} />
        </>
      )}
      {scores.length > 0 && <p className="muted" style={{ marginTop: 14 }}>Words recalled so far: {scores.join(", ")} (of 10)</p>}
      {phase === "scored" && <button type="button" className="btn" style={{ marginTop: 10 }} onClick={next}>Next</button>}
    </div>
  );
}
