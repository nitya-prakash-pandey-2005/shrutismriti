// One printable page for the Medical Officer: findings, method, and what to rule out first.
import { useEffect, useState } from "react";
import { getCheck } from "../store/db.js";
import { DIN_CUTOFF } from "../core/din.js";
import { pack, dirOf } from "../lib/i18n.js";
import { langOf } from "../content/index.js";
import { DOMAINS, REASONS, VERDICT, fmtDate } from "../ui/labels.js";
import { go } from "../lib/router.js";

const yn = (v) => (v === true || v === "yes" ? "yes" : v === false || v === "no" ? "no" : "–");

export default function DoctorNote({ id }) {
  const [c, setC] = useState(undefined);
  useEffect(() => { getCheck(id).then(setC); }, [id]);
  if (c === undefined) return <p className="muted">Loading…</p>;
  if (!c) return <p>Not found.</p>;
  const s = c.summary;
  const a = c.answers;
  const sc = s.scores;
  const p = pack(c.lang);
  const rows = [
    ["Hearing: digits-in-noise threshold", sc.srt == null ? "not done" : `${sc.srt.toFixed(1)} dB SNR (refer if above ${DIN_CUTOFF})${a.din?.antiphasic ? ", antiphasic" : ""}${a.din?.demo ? ", DEMO LENGTH" : ""}`],
    ["Word list, 3 learning trials (10/66)", sc.trials?.length ? `${sc.trials.join(" / ")} of 10` : "not done"],
    ["Delayed recall", sc.delayed == null ? "not done" : `${sc.delayed} of 10`],
    ["Animal naming, 60 s", sc.animals == null ? "not done" : `${sc.animals} unique${sc.switches != null ? `, ${sc.switches} cluster switches` : ""}`],
    ["Orientation (day, place)", a.orientation ? `${yn(a.orientation.day)} / ${yn(a.orientation.place)} correct` : "not done"],
    ["GDS-5", sc.gds5 == null ? "not done" : `${sc.gds5} of 5 (3 or more = low mood)`],
    ["PHQ-2 items", (a.phq2 || []).map(yn).join(" / ") || "not done"],
    ["Chair rise, 5 times", sc.chairRiseSeconds == null ? "not done" : `${sc.chairRiseSeconds} s (care if over 14)`],
    ["Nutrition: weight loss / appetite loss", `${yn(a.icope?.weightLoss)} / ${yn(a.icope?.appetiteLoss)}`],
    ["Vision: trouble seeing / eye disease or diabetes, BP medicine", `${yn(a.icope?.visionTrouble)} / ${yn(a.icope?.eyeProblem)}`],
    ["Brief CSI-D informant score", sc.informant == null ? "no informant" : `${sc.informant} of 6 (2 or more = concern)`],
  ];
  return (
    <div className="note">
      <div className="row noprint" style={{ marginBottom: 18 }}>
        <button type="button" className="btn" onClick={() => window.print()}>Print or save as PDF</button>
        <button type="button" className="btn quiet" onClick={() => go(`/result/${c.id}`)}>Back to result</button>
      </div>
      <h1>ShrutiSmriti awareness check: referral note</h1>
      <p className="muted">Not a diagnosis. Please assess clinically.</p>
      <div className="grid2" style={{ margin: "18px 0" }}>
        <div>
          <p><b>{c.person.name}</b>, {c.person.age} years, {c.person.gender === "f" ? "woman" : c.person.gender === "m" ? "man" : "–"}</p>
          <p>Schooling: {c.person.schooling === "none" ? "never schooled" : `${c.person.schooling} years`}. Language: {langOf(c.lang).name}.</p>
        </div>
        <div>
          <p>Date: {fmtDate(c.finishedAt)}</p>
          <p>Overall: <b>{VERDICT[s.colour].label}</b></p>
        </div>
      </div>
      <p lang={c.lang} dir={dirOf(c.lang)}>{p.prompts[VERDICT[s.colour].key]}</p>
      <table className="scores">
        <tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
      </table>
      <h3 style={{ marginTop: 20 }}>Findings</h3>
      <ul>
        {DOMAINS.filter(([d]) => s.icope[d].status === "care").map(([d, name]) => <li key={d}><b>{name}:</b> {s.icope[d].reasons.map((r) => REASONS[r] || r).join("; ")}</li>)}
        {DOMAINS.every(([d]) => s.icope[d].status !== "care") && <li>No domain flagged.</li>}
        {s.dropFromLast && <li><b>Change:</b> clearly lower than this person's previous check.</li>}
      </ul>
      <h3>Before any label, please rule out</h3>
      <p>Vitamin B12 deficiency · hypothyroidism (TSH) · depression · hearing loss (audiometry) · medicines that affect thinking · delirium if the change was sudden.</p>
      <h3>Method</h3>
      <p className="small">
        Digits-in-noise (24 adaptive triplets; Smits 2013 procedure; DIN-H referral cutoff {DIN_CUTOFF} dB). 10/66 Dementia Research Group adaptation of the CERAD
        word list. Category fluency (animals, 60 s, cross-language synonyms counted once). WHO ICOPE Step 1 items. GDS-5 (Hoyl 1999; GDS-H wording). PHQ-2.
        Brief CSI-D informant items. Memory thresholds are provisional, by schooling band, from ICMR-NCTB and LASI-DAD ranges.
      </p>
      <p style={{ marginTop: 28 }}>Checked by (ASHA / helper): ______________________ &nbsp; Signature: ____________</p>
    </div>
  );
}
