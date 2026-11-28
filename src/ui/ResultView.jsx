// The result card, shared by the finished check and a result received through a family link.
import { Brain, Ear, Smile, Footprints, Utensils, Eye, HeartHandshake, ShieldCheck, CircleAlert, TriangleAlert, Phone } from "lucide-react";
import { DOMAINS, REASONS, VERDICT } from "./labels.js";

const ICONS = { cognition: Brain, hearing: Ear, mood: Smile, mobility: Footprints, nutrition: Utensils, vision: Eye };
const MARK = { green: ShieldCheck, amber: TriangleAlert, red: CircleAlert };
import { pack, english, dirOf } from "../lib/i18n.js";

export default function ResultView({ lang, colour, icope, routes, hearingRefer }) {
  const p = pack(lang);
  const v = VERDICT[colour];
  const Mark = MARK[colour] || ShieldCheck;
  return (
    <>
      <section className={`verdict ${colour}`}>
        <span className="label"><Mark size={17} aria-hidden="true" />{v.label}</span>
        <h2 lang={lang} dir={dirOf(lang)}>{p.prompts[v.key]}</h2>
        {lang !== "en" && <p className="muted">{english.prompts[v.key]}</p>}
        {hearingRefer && <p lang={lang} dir={dirOf(lang)} style={{ marginTop: 10, fontWeight: 700 }}>{p.prompts.hearingCare}</p>}
      </section>

      <div className="sectionhead"><span className="ic"><ShieldCheck size={20} /></span><h3>WHO healthy-ageing check (ICOPE Step 1)</h3></div>
      <div className="domains">
        {DOMAINS.map(([id, name]) => {
          const d = icope?.[id] || { status: "not_done", reasons: [] };
          const Icon = ICONS[id];
          return (
            <div key={id} className={`domain ${d.status}`}>
              <span className="ic"><Icon size={19} aria-hidden="true" /></span>
              <div><b>{name}</b>
              <span>{d.status === "ok" ? "No concern found" : d.status === "not_done" ? "Not checked" : (d.reasons || []).map((r) => REASONS[r] || r).join(". ")}</span></div>
            </div>
          );
        })}
      </div>

      {routes?.length > 0 && (
        <>
          <div className="sectionhead"><span className="ic ok"><HeartHandshake size={20} /></span><h3>Help they can get</h3></div>
          <div className="routes">
            {routes.map((r) => (
              <article className="route" key={r.id}>
                {r.confidence && <span className={`tag ${r.confidence === "check" ? "check" : ""}`}>{r.confidence === "eligible" ? "Eligible by the answers given" : "Check eligibility"}</span>}
                <h3>{r.title}</h3>
                <p className="muted">{r.why}</p>
                <ol>{r.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                {r.phone && <a className="btn small ghost" href={`tel:${r.phone}`}><Phone size={16} aria-hidden="true" />Call {r.phone}</a>}
              </article>
            ))}
          </div>
        </>
      )}
      <p className="disclaimer">This is an awareness and referral check, not a diagnosis. Only a doctor can diagnose. Thresholds are provisional until ShrutiSmriti is validated against specialist assessment.</p>
    </>
  );
}
