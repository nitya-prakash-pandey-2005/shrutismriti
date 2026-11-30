// The result card, shared by the finished check and a result received through a family link.
// Order: verdict card (status, spoken sentence, "Hear again"), actions slot, six areas (care first),
// help they can get (collapsed rows), one safety line.
// Props: lang, colour, icope, routes, hearingRefer, onReplay (shows "Hear again"), actions (node under the verdict).
import { Brain, Ear, Smile, Footprints, Utensils, Eye, LifeBuoy, CircleAlert, CircleCheck, TriangleAlert, Phone, Volume2, Minus, Info, ChevronDown } from "lucide-react";
import { DOMAINS, REASONS, VERDICT } from "./labels.js";
import { Icon, InfoDisclosure, IconTile } from "./kit.jsx";
import { pack, english, dirOf } from "../lib/i18n.js";

const ICONS = { cognition: Brain, hearing: Ear, mood: Smile, mobility: Footprints, nutrition: Utensils, vision: Eye };
const MARK = { green: CircleCheck, amber: TriangleAlert, red: CircleAlert };

export default function ResultView({ lang, colour, icope, routes, hearingRefer, onReplay, actions }) {
  const p = pack(lang);
  const v = VERDICT[colour];
  const Mark = MARK[colour] || CircleCheck;
  const rows = DOMAINS.map(([id, name]) => ({ id, name, d: icope?.[id] || { status: "not_done", reasons: [] } }));
  const rank = (s) => (s === "care" ? 0 : s === "ok" ? 1 : 2);
  const ordered = [...rows].sort((a, b) => rank(a.d.status) - rank(b.d.status));
  return (
    <>
      <section className={`verdict ${colour}`}>
        <div className="verdict-top">
          <span className="vmark" aria-hidden="true"><Icon as={Mark} size="l" /></span>
          <span className="label">{v.label}</span>
        </div>
        <h2 lang={lang} dir={dirOf(lang)}>{p.prompts[v.key]}</h2>
        {lang !== "en" && <p className="muted vgloss">{english.prompts[v.key]}</p>}
        {hearingRefer && <p className="vhear" lang={lang} dir={dirOf(lang)}>{p.prompts.hearingCare}</p>}
        <div className="verdict-foot">
          {onReplay && <button type="button" className="btn quiet hear" onClick={onReplay}><Icon as={Volume2} size="m" /><span>Hear again</span></button>}
          <span className="vnote"><Icon as={Info} size="s" />Awareness check, not a diagnosis</span>
        </div>
      </section>

      {actions}

      <div className="sectionhead"><h3>6 areas</h3></div>
      <div className="domains">
        {ordered.map(({ id, name, d }) => {
          const Domain = ICONS[id];
          const care = d.status === "care";
          return (
            <div key={id} className={`domain ${d.status}`}>
              <span className="dom-ic" aria-hidden="true"><Icon as={Domain} size="m" /></span>
              <div className="dom-main">
                <b>{name}</b>
                {care && <span className="dom-why">{(d.reasons || []).map((r) => REASONS[r] || r).join(". ")}</span>}
              </div>
              <span className="dom-state">
                {d.status === "ok" && <><Icon as={CircleCheck} size="m" /><span className="sr-only">No concern found</span></>}
                {care && <><Icon as={TriangleAlert} size="s" />Look</>}
                {d.status === "not_done" && <><Icon as={Minus} size="m" /><span>Not checked</span></>}
              </span>
            </div>
          );
        })}
      </div>
      <InfoDisclosure label="About these 6 areas">
        <p>The areas follow the WHO healthy-ageing check (ICOPE Step 1): memory, hearing, mood, moving, eating and seeing.</p>
        <p>Thresholds are provisional until ShrutiSmriti is validated against specialist assessment.</p>
      </InfoDisclosure>

      {routes?.length > 0 && (
        <>
          <div className="sectionhead"><IconTile icon={LifeBuoy} tone="ok" /><h3>Help they can get</h3></div>
          <div className="routes">
            {routes.map((r) => (
              <article className="route" key={r.id}>
                <details>
                  <summary>
                    <span className="rt">
                      <h3>{r.title}</h3>
                      {r.confidence && <span className={`tag ${r.confidence === "check" ? "check" : ""}`}>{r.confidence === "eligible" ? "Eligible by the answers given" : "Check eligibility"}</span>}
                    </span>
                    <Icon as={ChevronDown} size="m" className="info-chev" />
                  </summary>
                  <div className="rbody">
                    <p className="muted">{r.why}</p>
                    <ol>{r.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                  </div>
                </details>
                {r.phone && <a className="btn small ghost call" href={`tel:${r.phone}`}><Icon as={Phone} size="s" />Call {r.phone}</a>}
              </article>
            ))}
          </div>
        </>
      )}
      <p className="disclaimer">Only a doctor can diagnose.</p>
    </>
  );
}
