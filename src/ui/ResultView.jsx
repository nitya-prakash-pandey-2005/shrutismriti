// The result card, shared by the finished check and a result received through a family link.
import { DOMAINS, REASONS, VERDICT } from "./labels.js";
import { pack, english, dirOf } from "../lib/i18n.js";

export default function ResultView({ lang, colour, icope, routes, hearingRefer }) {
  const p = pack(lang);
  const v = VERDICT[colour];
  return (
    <>
      <section className={`verdict ${colour}`}>
        <span className="label">{v.label}</span>
        <h2 lang={lang} dir={dirOf(lang)}>{p.prompts[v.key]}</h2>
        {lang !== "en" && <p className="muted">{english.prompts[v.key]}</p>}
        {hearingRefer && <p lang={lang} dir={dirOf(lang)} style={{ marginTop: 10, fontWeight: 700 }}>{p.prompts.hearingCare}</p>}
      </section>

      <h3>WHO healthy-ageing check (ICOPE Step 1)</h3>
      <div className="domains">
        {DOMAINS.map(([id, name]) => {
          const d = icope?.[id] || { status: "not_done", reasons: [] };
          return (
            <div key={id} className={`domain ${d.status}`}>
              <b>{name}</b>
              <span>{d.status === "ok" ? "No concern found" : d.status === "not_done" ? "Not checked" : (d.reasons || []).map((r) => REASONS[r] || r).join(". ")}</span>
            </div>
          );
        })}
      </div>

      {routes?.length > 0 && (
        <>
          <h3>Help they can get</h3>
          <div className="routes">
            {routes.map((r) => (
              <article className="route" key={r.id}>
                {r.confidence && <span className={`tag ${r.confidence === "check" ? "check" : ""}`}>{r.confidence === "eligible" ? "Eligible by the answers given" : "Check eligibility"}</span>}
                <h3>{r.title}</h3>
                <p className="muted">{r.why}</p>
                <ol>{r.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                {r.phone && <a className="btn small ghost" href={`tel:${r.phone}`}>Call {r.phone}</a>}
              </article>
            ))}
          </div>
        </>
      )}
      <p className="disclaimer">This is an awareness and referral check, not a diagnosis. Only a doctor can diagnose. Thresholds are provisional until ShrutiSmriti is validated against specialist assessment.</p>
    </>
  );
}
