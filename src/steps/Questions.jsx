// WHO ICOPE screening questions (nutrition, vision, hearing), then mood: PHQ-2 and GDS-5. All yes/no by voice.
import { useState } from "react";
import { Ear, Eye, Smile, Utensils } from "lucide-react";
import YesNoQuestion from "../ui/YesNoQuestion.jsx";
import { IconTile, StepProgress } from "../ui/kit.jsx";
import { answer, getSession } from "../store/session.js";
import { questionList } from "../lib/i18n.js";

const FIELD_ICON = { weightLoss: Utensils, appetiteLoss: Utensils, visionTrouble: Eye, eyeProblem: Eye, hearingSelf: Ear };

export default function Questions({ s, p, next, mode, setMode }) {
  const list = questionList(p);
  const [i, setI] = useState(0);
  const q = list[i];

  const pick = (v) => {
    const a = getSession().answers;
    if (q.group === "icope") answer({ icope: { ...(a.icope || {}), [q.field]: v === "yes" ? true : v === "no" ? false : null } });
    else {
      const arr = [...(a[q.group] || [])];
      arr[q.index] = v;
      answer({ [q.group]: arr });
    }
    if (i + 1 < list.length) setI(i + 1);
    else next();
  };

  const Icon = q.group === "icope" ? FIELD_ICON[q.field] || Smile : Smile;
  return (
    <div className="step step-questions">
      <div className="qhead">
        <IconTile icon={Icon} tone="accent" />
        <StepProgress value={i + 1} total={list.length} />
      </div>
      <YesNoQuestion key={q.key} code={s.lang} p={p} k={q.key} text={q.q} en={q.en} mode={mode} setMode={setMode} onPick={pick} />
    </div>
  );
}
