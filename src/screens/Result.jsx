import { useEffect, useState } from "react";
import { getCheck } from "../store/db.js";
import { encodeResult } from "../core/share.js";
import { CalendarClock, FileText, Send, Plus } from "lucide-react";
import { say, stopSpeaking, setVoiceProfile } from "../voice/speaker.js";
import { voiceProfile } from "../core/voiceprofile.js";
import FollowUpPlan from "../ui/FollowUpPlan.jsx";
import { pack, bcp } from "../lib/i18n.js";
import { go } from "../lib/router.js";
import ResultView from "../ui/ResultView.jsx";
import { VERDICT, fmtDate } from "../ui/labels.js";

export function sharePayload(c) {
  const s = c.summary;
  return {
    v: 1, name: c.person.name, age: c.person.age, lang: c.lang, at: c.finishedAt, colour: s.colour,
    hearingRefer: s.hearingRefer, concerns: s.concerns, routes: s.routes.map((r) => r.id),
    icope: Object.fromEntries(Object.entries(s.icope).map(([k, d]) => [k, { status: d.status, reasons: d.reasons }])),
    scores: s.scores,
  };
}

export default function Result({ id }) {
  const [c, setC] = useState(undefined);
  const [link, setLink] = useState("");
  useEffect(() => { getCheck(id).then(setC); }, [id]);

  useEffect(() => {
    if (!c) return undefined;
    const p = pack(c.lang);
    setVoiceProfile(voiceProfile(c));
    (async () => {
      await say({ code: c.lang, key: VERDICT[c.summary.colour].key, text: p.prompts[VERDICT[c.summary.colour].key], bcp: bcp(c.lang) });
      if (c.summary.hearingRefer) await say({ code: c.lang, key: "hearingCare", text: p.prompts.hearingCare, bcp: bcp(c.lang) });
    })();
    return () => { stopSpeaking(); setVoiceProfile(); };
  }, [c?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (c === undefined) return <p className="muted">Loading…</p>;
  if (!c) return <div className="panel" style={{ maxWidth: 680 }}><h2>Result not found on this phone</h2><button type="button" className="btn" onClick={() => go("/elders")}>My elders</button></div>;

  const s = c.summary;
  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/r/${await encodeResult(sharePayload(c))}`;
    setLink(url);
    const text = `ShrutiSmriti check for ${c.person.name}: ${VERDICT[s.colour].label}. Open: ${url}`;
    if (navigator.share) navigator.share({ title: "ShrutiSmriti result", text, url }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <div style={{ maxWidth: 980 }}>
      <p className="muted">{c.person.name}, {c.person.age} years · checked {fmtDate(c.finishedAt)}</p>
      <ResultView lang={c.lang} colour={s.colour} icope={s.icope} routes={s.routes} hearingRefer={s.hearingRefer} />
      <div className="sectionhead"><span className="ic haldi"><CalendarClock size={20} /></span><h3>Follow-up plan</h3></div>
      <div className="panel" style={{ marginBottom: 22 }}>
        <FollowUpPlan check={c} onChange={setC} />
      </div>
      <div className="row noprint">
        <button type="button" className="btn" onClick={() => go(`/note/${c.id}`)}><FileText size={19} aria-hidden="true" />Doctor's note</button>
        <button type="button" className="btn ghost" onClick={share}><Send size={18} aria-hidden="true" />{c.mode === "family" ? "Send the result back to family" : "Send to family"}</button>
        <button type="button" className="btn quiet" onClick={() => go("/setup")}><Plus size={18} aria-hidden="true" />New check</button>
      </div>
      {link && <p className="small" style={{ wordBreak: "break-all", marginTop: 12 }}>Link: <a href={link}>{link.slice(0, 80)}…</a> <button type="button" className="btn small quiet" onClick={() => navigator.clipboard?.writeText(link)}>Copy</button></p>}
    </div>
  );
}
