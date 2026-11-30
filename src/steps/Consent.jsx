import { useState } from "react";
import { House, OctagonX, ShieldCheck } from "lucide-react";
import YesNoQuestion from "../ui/YesNoQuestion.jsx";
import { BigAction, IconTile } from "../ui/kit.jsx";
import { StepHead } from "./parts.jsx";
import { answer, clearSession } from "../store/session.js";
import { english } from "../lib/i18n.js";
import { go } from "../lib/router.js";

export default function Consent({ s, p, next, mode, setMode }) {
  const [declined, setDeclined] = useState(false);
  if (declined) {
    return (
      <div className="step step-stopped">
        <IconTile icon={OctagonX} tone="muted" size="lg" />
        <h2>The check has stopped</h2>
        <p className="lede">Nothing was saved.</p>
        <BigAction icon={House} label="Back to start" onClick={() => { clearSession(); go("/"); }} />
      </div>
    );
  }
  return (
    <div className="step step-consent">
      <StepHead icon={ShieldCheck}>
        <YesNoQuestion
          code={s.lang} p={p} k="consent" text={p.prompts.consent} en={english.prompts.consent} mode={mode} setMode={setMode}
          note="Read it with them."
          onPick={(v, how) => {
            if (v === "yes") { answer({ consent: { at: new Date().toISOString(), how: how === "tap" ? "tap" : "voice" } }); next(); }
            else if (v === "no") setDeclined(true);
          }}
        />
      </StepHead>
    </div>
  );
}
