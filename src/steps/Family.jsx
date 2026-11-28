// Brief CSI-D informant questions, answered by a family member by voice.
// Then, only when needed, two eligibility questions for a free hearing aid.
import { useState } from "react";
import Prompt from "../ui/Prompt.jsx";
import YesNoQuestion from "../ui/YesNoQuestion.jsx";
import { answer, getSession } from "../store/session.js";
import { english } from "../lib/i18n.js";

export default function Family({ s, p, finish, mode, setMode }) {
  const [i, setI] = useState(-1); // -1 = intro
  const needsEligibility = Boolean(getSession()?.answers?.din?.refer) && Number(s.person.age) >= 60;
  const [stage, setStage] = useState("csid"); // csid, income, udid

  const pick = (v) => {
    const arr = [...(getSession().answers.csid || [])];
    arr[i] = v;
    answer({ csid: arr });
    if (i + 1 < p.csid.length) setI(i + 1);
    else if (needsEligibility) setStage("income");
    else finish();
  };

  if (stage === "income" || stage === "udid") {
    const isIncome = stage === "income";
    const set = (v) => {
      answer(isIncome ? { incomeOk: v } : { udid: v });
      if (isIncome) setStage("udid"); else finish();
    };
    return (
      <div>
        <h2>{isIncome ? "Free hearing aid: one question" : "One more question"}</h2>
        <p className="lede">{isIncome ? "Does the family have a BPL card, or an income of up to ₹15,000 a month?" : "Does the elder have a UDID disability card showing 40% or more?"}</p>
        <p className="stepnote">For the helper. This only decides which free schemes to show.</p>
        <div className="yesno">
          <button type="button" className="yes" onClick={() => set(true)}>Yes</button>
          <button type="button" className="no" onClick={() => set(false)}>No</button>
          <button type="button" className="dk" onClick={() => set(null)}>Don't know</button>
        </div>
      </div>
    );
  }

  if (i === -1) {
    return (
      <div>
        <Prompt code={s.lang} k="familyIntro" text={p.prompts.familyIntro} en={english.prompts.familyIntro} />
        <p className="stepnote">Six questions for someone who has known them for years. Answer by voice or tap.</p>
        <div className="row">
          <button type="button" className="btn" onClick={() => setI(0)}>A family member is here</button>
          <button type="button" className="btn ghost" onClick={() => (needsEligibility ? setStage("income") : finish())}>No one is available</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="muted small">Family question {i + 1} of {p.csid.length}</p>
      <YesNoQuestion key={i} code={s.lang} p={p} k={`csid_${i}`} text={p.csid[i]} en={english.csid[i]} mode={mode} setMode={setMode} onPick={pick} />
    </div>
  );
}
