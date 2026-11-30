import { Check, Turtle } from "lucide-react";
import { Icon, StepProgress, Switch } from "./kit.jsx";

export const STEPS = [
  { id: "consent", label: "Consent" },
  { id: "hearing", label: "Hearing" },
  { id: "words", label: "Ten words" },
  { id: "animals", label: "Animals" },
  { id: "orientation", label: "Day and place" },
  { id: "delayed", label: "Words again" },
  { id: "questions", label: "Health questions" },
  { id: "mobility", label: "Chair rise" },
  { id: "family", label: "Family" },
];

// Desktop: a vertical stepper beside the question. Phone: a strip with the name, "Step 2/9" and nine bars.
// The step label stays the last <span> of its <li> (the screenshot script reads it).
export default function Rail({ session, adapted = false, onAdapt }) {
  const p = session.person;
  const total = STEPS.length;
  const name = p.name || "Elder";
  const label = STEPS[session.step]?.label || "";
  return (
    <aside className="panel rail" aria-label="Progress">
      <div className="who">
        <span className="avatar" aria-hidden="true">{name.trim().charAt(0).toUpperCase() || "E"}</span>
        <div className="who-text">
          <b>{name}</b>
          {p.age ? <span className="muted small age">{p.age} yrs</span> : null}
          <span className="rail-now" aria-hidden="true">{label} {session.step + 1}/{total}</span>
        </div>
        <StepProgress variant="ring" value={session.step + 1} total={total} label={label} className="rail-ring" />
        {onAdapt && (
          <Switch className="rail-switch-phone" checked={adapted} onChange={onAdapt} icon={Turtle} label="Slower voice" hideLabel />
        )}
      </div>
      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s.id} className={i < session.step ? "done" : i === session.step ? "now" : ""} aria-current={i === session.step ? "step" : undefined}>
            <span className="dot" aria-hidden="true">{i < session.step ? <Icon as={Check} size="s" /> : null}</span>
            <span>{s.label}</span>
          </li>
        ))}
      </ol>
      {onAdapt && (
        <div className="voicepace">
          <Switch checked={adapted} onChange={onAdapt} icon={Turtle} label="Slower voice" />
        </div>
      )}
    </aside>
  );
}
