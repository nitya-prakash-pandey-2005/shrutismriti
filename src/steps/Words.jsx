// 10/66 word list: hear ten words, say them back. Three trials, same words in a fixed new order each time.
import { useEffect, useState } from "react";
import { Check, ListOrdered, Play, Volume2 } from "lucide-react";
import Prompt from "../ui/Prompt.jsx";
import VoiceBox from "../ui/VoiceBox.jsx";
import { Icon, BigAction, Chip, Dots, InfoDisclosure } from "../ui/kit.jsx";
import { StepHead } from "./parts.jsx";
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
  const scored = phase === "scored";
  return (
    <div className="step step-words">
      <div className="trialrow">
        <span className="meta">Trial</span>
        <Dots total={3} on={scored ? 3 : trial} now={scored ? null : trial} label={`Trial ${Math.min(trial + 1, 3)} of 3`} />
      </div>

      {phase === "intro" && (
        <>
          <StepHead icon={ListOrdered}>
            <Prompt key={trial} code={s.lang} k={introKey} text={p.prompts[introKey]} en={english.prompts[introKey]} onDone={() => setPhase("presenting")} />
          </StepHead>
          <BigAction icon={Play} label="Start the words" onClick={() => setPhase("presenting")} />
        </>
      )}

      {phase === "presenting" && (
        <div className="presenting" aria-live="polite">
          <span className="speaker-orb" aria-hidden="true"><Icon as={Volume2} size="xl" /></span>
          <p className="wordcount">Word {Math.max(shown, 1)} / 10</p>
          <Dots total={10} on={Math.max(shown - 1, 0)} now={shown > 0 ? shown - 1 : null} label={`${shown} of 10 words spoken`} />
        </div>
      )}

      {phase === "recall" && (
        <div className="recall">
          <Prompt code={s.lang} k="wordsRecall" text={p.prompts.wordsRecall} en={english.prompts.wordsRecall} autoplay={false} />
          <VoiceBox key={trial} code={s.lang} kind="words" mode={mode} onModeChange={setMode} armed={armed} onAnswer={onAnswer} words={list} />
        </div>
      )}

      {scores.length > 0 && (
        <div className="scorechips" aria-label={`Words recalled so far: ${scores.join(", ")} of 10`}>
          <span className="meta">Recalled</span>
          {scores.map((n, i) => <Chip key={i} icon={Check} tone="accent">{n}/10</Chip>)}
        </div>
      )}

      {scored && <BigAction label="Next" onClick={next} />}

      {(phase === "intro" || phase === "presenting") && (
        <InfoDisclosure label="Why spoken only?">
          <p>The words are only spoken, never shown, so reading does not help.</p>
        </InfoDisclosure>
      )}
    </div>
  );
}
