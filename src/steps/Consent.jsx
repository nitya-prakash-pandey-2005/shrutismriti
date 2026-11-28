import { useState } from "react";
import YesNoQuestion from "../ui/YesNoQuestion.jsx";
import { answer, clearSession } from "../store/session.js";
import { english } from "../lib/i18n.js";
import { go } from "../lib/router.js";

export default function Consent({ s, p, next, mode, setMode }) {
  const [declined, setDeclined] = useState(false);
  if (declined) {
    return (
      <div>
        <h2>The check has stopped</h2>
        <p className="lede">Nothing was saved. You can start again whenever they are ready.</p>
        <button type="button" className="btn" onClick={() => { clearSession(); go("/"); }}>Back to start</button>
      </div>
    );
  }
  return (
    <YesNoQuestion
      code={s.lang} p={p} k="consent" text={p.prompts.consent} en={english.prompts.consent} mode={mode} setMode={setMode}
      note="Read together. The elder answers by voice."
      onPick={(v, how) => {
        if (v === "yes") { answer({ consent: { at: new Date().toISOString(), how: how === "tap" ? "tap" : "voice" } }); next(); }
        else if (v === "no") setDeclined(true);
      }}
    />
  );
}
