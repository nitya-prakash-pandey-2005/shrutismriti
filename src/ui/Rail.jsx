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

export default function Rail({ session }) {
  const p = session.person;
  return (
    <aside className="rail" aria-label="Progress">
      <div className="who">
        <b>{p.name || "Elder"}</b>
        <span className="muted small">{[p.age && `${p.age} years`, p.schooling === "none" ? "never schooled" : p.schooling && `${p.schooling} years school`].filter(Boolean).join(", ")}</span>
      </div>
      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s.id} className={i < session.step ? "done" : i === session.step ? "now" : ""} aria-current={i === session.step ? "step" : undefined}>
            <span className="dot" />
            <span>{s.label}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}
