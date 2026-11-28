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

function ProgressRing({ step }) {
  const r = 24, c = 2 * Math.PI * r;
  return (
    <div className="progressring" aria-hidden="true">
      <svg viewBox="0 0 58 58">
        <defs>
          <linearGradient id="pr-g" x1="0" y1="0" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#9a7bff" /><stop offset=".52" stopColor="#5b8cff" /><stop offset="1" stopColor="#2fd5f0" />
          </linearGradient>
        </defs>
        <circle cx="29" cy="29" r={r} fill="none" stroke="var(--line-2)" strokeWidth="5" />
        <circle cx="29" cy="29" r={r} fill="none" stroke="url(#pr-g)" strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - step / STEPS.length)} />
      </svg>
      <span>{step + 1}/9</span>
    </div>
  );
}

export default function Rail({ session, adapted = false, onAdapt }) {
  const p = session.person;
  return (
    <aside className="panel rail" aria-label="Progress">
      <div className="who">
        <ProgressRing step={session.step} />
        <div>
          <b>{p.name || "Elder"}</b>
          <span className="muted small">{[p.age && `${p.age} years`, p.schooling === "none" ? "never schooled" : p.schooling && `${p.schooling} years school`].filter(Boolean).join(", ")}</span>
        </div>
      </div>
      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s.id} className={i < session.step ? "done" : i === session.step ? "now" : ""} aria-current={i === session.step ? "step" : undefined}>
            <span className="dot" />
            <span>{s.label}</span>
          </li>
        ))}
      </ol>
      {onAdapt && (
        <div className="voicepace">
          <button type="button" className="switch" role="switch" aria-checked={adapted} onClick={() => onAdapt(!adapted)}>
            <span className="track" aria-hidden="true" />Slower, louder voice
          </button>
        </div>
      )}
    </aside>
  );
}
