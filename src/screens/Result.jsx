import { useEffect, useState } from "react";
import { getCheck } from "../store/db.js";
import { encodeResult } from "../core/share.js";
import { say, stopSpeaking } from "../voice/speaker.js";
import { pack, bcp } from "../lib/i18n.js";
import { go } from "../lib/router.js";
import ResultView from "../ui/ResultView.jsx";
import { VERDICT, fmtDate, addMonths } from "../ui/labels.js";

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
    (async () => {
      await say({ code: c.lang, key: VERDICT[c.summary.colour].key, text: p.prompts[VERDICT[c.summary.colour].key], bcp: bcp(c.lang) });
      if (c.summary.hearingRefer) await say({ code: c.lang, key: "hearingCare", text: p.prompts.hearingCare, bcp: bcp(c.lang) });
    })();
    return () => stopSpeaking();
  }, [c]);

  if (c === undefined) return <p className="muted">Loading…</p>;
  if (!c) return <div className="panel"><h2>Result not found on this phone</h2><button type="button" className="btn" onClick={() => go("/elders")}>My elders</button></div>;

  const s = c.summary;
  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/r/${await encodeResult(sharePayload(c))}`;
    setLink(url);
    const text = `ShrutiSmriti check for ${c.person.name}: ${VERDICT[s.colour].label}. Open: ${url}`;
    if (navigator.share) navigator.share({ title: "ShrutiSmriti result", text, url }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <div style={{ maxWidth: 880 }}>
      <p className="muted">{c.person.name}, {c.person.age} years · {fmtDate(c.finishedAt)} · next check by {fmtDate(addMonths(c.finishedAt, 6))}</p>
      <ResultView lang={c.lang} colour={s.colour} icope={s.icope} routes={s.routes} hearingRefer={s.hearingRefer} />
      <div className="row noprint">
        <button type="button" className="btn" onClick={() => go(`/note/${c.id}`)}>Doctor's note</button>
        <button type="button" className="btn ghost" onClick={share}>{c.mode === "family" ? "Send the result back to family" : "Send to family"}</button>
        <button type="button" className="btn quiet" onClick={() => go("/setup")}>New check</button>
      </div>
      {link && <p className="small" style={{ wordBreak: "break-all", marginTop: 12 }}>Link: <a href={link}>{link.slice(0, 80)}…</a> <button type="button" className="btn small quiet" onClick={() => navigator.clipboard?.writeText(link)}>Copy</button></p>}
    </div>
  );
}
