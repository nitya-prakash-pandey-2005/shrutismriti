// Brief CSI-D informant questions, answered by a family member by voice.
// Then, only when needed, two eligibility questions for a free hearing aid.
import { useState } from "react";
import { CreditCard, Users, Wallet } from "lucide-react";
import Prompt from "../ui/Prompt.jsx";
import YesNoQuestion from "../ui/YesNoQuestion.jsx";
import { BigAction, IconTile, InfoDisclosure, StepProgress } from "../ui/kit.jsx";
import { StepHead, StepActions } from "./parts.jsx";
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
      <div className="step step-elig" key={stage}>
        <div className="qhead">
          <IconTile icon={isIncome ? Wallet : CreditCard} tone="haldi" />
          <StepProgress value={isIncome ? 1 : 2} total={2} label="Free hearing aid" />
        </div>
        <h2 className="qtext">{isIncome ? "BPL card, or income up to ₹15,000 a month?" : "UDID card, 40% or more?"}</h2>
        <div className="yesno">
          <button type="button" className="yes" onClick={() => set(true)}>Yes</button>
          <button type="button" className="no" onClick={() => set(false)}>No</button>
          <button type="button" className="dk" onClick={() => set(null)}>Don't know</button>
        </div>
        <InfoDisclosure label="For the helper">
          <p>{isIncome ? "Does the family have a BPL card, or an income of up to ₹15,000 a month?" : "Does the elder have a UDID disability card showing 40% or more?"}</p>
          <p>This only decides which free schemes to show.</p>
        </InfoDisclosure>
      </div>
    );
  }

  if (i === -1) {
    return (
      <div className="step step-family">
        <StepHead icon={Users}>
          <Prompt code={s.lang} k="familyIntro" text={p.prompts.familyIntro} en={english.prompts.familyIntro} />
        </StepHead>
        <StepActions className="stacked">
          <BigAction icon={Users} label="A family member is here" onClick={() => setI(0)} />
          <BigAction variant="ghost" label="No one is available" onClick={() => (needsEligibility ? setStage("income") : finish())} />
        </StepActions>
        <InfoDisclosure label="About these questions">
          <p>Six questions for someone who has known them for years. Answer by voice or tap.</p>
        </InfoDisclosure>
      </div>
    );
  }

  return (
    <div className="step step-questions">
      <div className="qhead">
        <IconTile icon={Users} tone="accent" />
        <StepProgress value={i + 1} total={p.csid.length} />
      </div>
      <YesNoQuestion key={i} code={s.lang} p={p} k={`csid_${i}`} text={p.csid[i]} en={english.csid[i]} mode={mode} setMode={setMode} onPick={pick} />
    </div>
  );
}
