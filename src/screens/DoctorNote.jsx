// One printable page for the Medical Officer: findings, method, and what to rule out first.
import { useEffect, useState } from "react";
import { Printer, ArrowLeft, Stethoscope, Brain, Ear, Smile, Footprints, Utensils, Eye, Unlink, Users } from "lucide-react";
import { getCheck } from "../store/db.js";
import { DIN_CUTOFF } from "../core/din.js";
import { pack, dirOf } from "../lib/i18n.js";
import { langOf } from "../content/index.js";
import { DOMAINS, REASONS, VERDICT, fmtDate } from "../ui/labels.js";
import { go } from "../lib/router.js";
import { Icon, BigAction, Loading, Empty } from "../ui/kit.jsx";

const DOM_ICON = { cognition: Brain, hearing: Ear, mood: Smile, mobility: Footprints, nutrition: Utensils, vision: Eye };
const yn = (v) => (v === true || v === "yes" ? "yes" : v === false || v === "no" ? "no" : "-");

export default function DoctorNote({ id }) {
  const [c, setC] = useState(undefined);
  useEffect(() => { getCheck(id).then(setC); }, [id]);
  if (c === undefined) return <Loading />;
  if (!c) return <section className="screen narrow"><Empty icon={Unlink} title="Note not found" action={<BigAction icon={Users} label="My elders" onClick={() => go("/elders")} />} /></section>;
  const s = c.summary;
  const a = c.answers;
  const sc = s.scores;
  const p = pack(c.lang);
  // Rows grouped for the doctor: hearing, memory, mood, body. Wording and values are unchanged.
  const groups = [
    ["Hearing", [
      ["Hearing: digits-in-noise threshold", sc.srt == null ? "not done" : `${sc.srt.toFixed(1)} dB SNR (refer if above ${DIN_CUTOFF})${a.din?.antiphasic ? ", antiphasic" : ""}${a.din?.demo ? ", DEMO LENGTH" : ""}`],
    ]],
    ["Memory", [
      ["Word list, 3 learning trials (10/66)", sc.trials?.length ? `${sc.trials.join(" / ")} of 10` : "not done"],
      ["Delayed recall", sc.delayed == null ? "not done" : `${sc.delayed} of 10`],
      ["Animal naming, 60 s", sc.animals == null ? "not done" : `${sc.animals} unique${sc.switches != null ? `, ${sc.switches} cluster switches` : ""}`],
      ["Orientation (day, place)", a.orientation ? `${yn(a.orientation.day)} / ${yn(a.orientation.place)} correct` : "not done"],
      ["Brief CSI-D informant score", sc.informant == null ? "no informant" : `${sc.informant} of 6 (2 or more = concern)`],
    ]],
    ["Mood", [
      ["GDS-5", sc.gds5 == null ? "not done" : `${sc.gds5} of 5 (3 or more = low mood)`],
      ["PHQ-2 items", (a.phq2 || []).map(yn).join(" / ") || "not done"],
    ]],
    ["Body", [
      ["Chair rise, 5 times", sc.chairRiseSeconds == null ? "not done" : `${sc.chairRiseSeconds} s (care if over 14)`],
      ["Nutrition: weight loss / appetite loss", `${yn(a.icope?.weightLoss)} / ${yn(a.icope?.appetiteLoss)}`],
      ["Vision: trouble seeing / eye disease or diabetes, BP medicine", `${yn(a.icope?.visionTrouble)} / ${yn(a.icope?.eyeProblem)}`],
    ]],
  ];
  const flagged = DOMAINS.filter(([d]) => s.icope[d].status === "care");
  const gender = c.person.gender === "f" ? "woman" : c.person.gender === "m" ? "man" : "";

  return (
    <div className="notepage">
      <div className="notebar noprint">
        <BigAction icon={Printer} label="Print or save as PDF" onClick={() => window.print()} />
        <BigAction icon={ArrowLeft} variant="quiet" label="Back to result" onClick={() => go(`/result/${c.id}`)} />
      </div>

      <article className="note">
        <header className="note-head">
          <span className="note-mark" aria-hidden="true"><Icon as={Stethoscope} size="l" /></span>
          <div className="note-title">
            <p className="note-kicker">ShrutiSmriti awareness check</p>
            <h1>Referral note</h1>
          </div>
          <p className="muted note-disc">Not a diagnosis. Please assess clinically.</p>
        </header>

        <div className="note-who">
          <div>
            <p className="note-name"><b>{c.person.name}</b>, {c.person.age} years{gender ? `, ${gender}` : ""}</p>
            <p>Schooling: {c.person.schooling === "none" ? "never schooled" : `${c.person.schooling} years`}. Language: {langOf(c.lang).name}.</p>
            <p>Date: {fmtDate(c.finishedAt)}</p>
          </div>
          <p className={`note-verdict ${s.colour}`}>Overall: <b>{VERDICT[s.colour].label}</b></p>
        </div>

        <p className="note-say" lang={c.lang} dir={dirOf(c.lang)}>{p.prompts[VERDICT[s.colour].key]}</p>

        <h3>Findings</h3>
        <ul className="note-findings">
          {flagged.map(([d, name]) => {
            const Domain = DOM_ICON[d];
            return <li key={d}><Icon as={Domain} size="s" /><span><b>{name}:</b> {s.icope[d].reasons.map((r) => REASONS[r] || r).join("; ")}</span></li>;
          })}
          {flagged.length === 0 && <li>No domain flagged.</li>}
          {s.dropFromLast && <li><b>Change:</b> clearly lower than this person's previous check.</li>}
        </ul>

        <h3>Scores</h3>
        <table className="scores">
          {groups.map(([g, rows]) => (
            <tbody key={g}>
              <tr className="grp"><th colSpan={2} scope="colgroup">{g}</th></tr>
              {rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}
            </tbody>
          ))}
        </table>

        <h3>Before any label, please rule out</h3>
        <p>Vitamin B12 deficiency · hypothyroidism (TSH) · depression · hearing loss (audiometry) · medicines that affect thinking · delirium if the change was sudden.</p>

        <h3>Method</h3>
        <p className="small note-method">
          Digits-in-noise (24 adaptive triplets; Smits 2013 procedure; DIN-H referral cutoff {DIN_CUTOFF} dB). 10/66 Dementia Research Group adaptation of the CERAD
          word list. Category fluency (animals, 60 s, cross-language synonyms counted once). WHO ICOPE Step 1 items. GDS-5 (Hoyl 1999; GDS-H wording). PHQ-2.
          Brief CSI-D informant items. Memory thresholds are provisional, by schooling band, from ICMR-NCTB and LASI-DAD ranges.
        </p>
        <p className="note-sign">Checked by (ASHA / helper): ______________________ &nbsp; Signature: ____________</p>
      </article>
    </div>
  );
}
