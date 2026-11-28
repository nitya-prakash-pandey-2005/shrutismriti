// A result that arrived through a family link. The data travels inside the link; nothing is fetched or stored.
import { useEffect, useState } from "react";
import { decodeResult, validResult } from "../core/share.js";
import { routeInfo } from "../core/router.js";
import ResultView from "../ui/ResultView.jsx";
import { fmtDate } from "../ui/labels.js";
import { DIN_CUTOFF } from "../core/din.js";

export default function Received({ code }) {
  const [r, setR] = useState(undefined);
  useEffect(() => { decodeResult(code).then((o) => setR(validResult(o))); }, [code]);
  if (r === undefined) return <p className="muted">Opening the result…</p>;
  if (!r || !r.colour) {
    return (
      <div className="panel" style={{ maxWidth: 680 }}>
        <h2>This link is incomplete</h2>
        <p>Part of the link is missing, so the result cannot be shown. Ask them to send it again, and open the whole link.</p>
      </div>
    );
  }
  const sc = r.scores || {};
  return (
    <div style={{ maxWidth: 880 }}>
      <p className="muted">Result received for <b>{r.name}</b>, {r.age} years · checked {fmtDate(r.at)}</p>
      <ResultView lang={r.lang} colour={r.colour} icope={r.icope} routes={(r.routes || []).map(routeInfo).filter(Boolean)} hearingRefer={r.hearingRefer} />
      <table className="scores" style={{ marginBottom: 18 }}>
        <tbody>
          <tr><th scope="row">Hearing threshold</th><td>{sc.srt == null ? "not done" : `${sc.srt.toFixed(1)} dB (refer above ${DIN_CUTOFF})`}</td></tr>
          <tr><th scope="row">Words: trials / delayed</th><td>{(sc.trials || []).join(" / ") || "–"} / {sc.delayed ?? "–"} of 10</td></tr>
          <tr><th scope="row">Animals in 60 s</th><td>{sc.animals ?? "–"}</td></tr>
          <tr><th scope="row">Mood (GDS-5)</th><td>{sc.gds5 ?? "–"} of 5</td></tr>
        </tbody>
      </table>
      <button type="button" className="btn noprint" onClick={() => window.print()}>Print for the doctor</button>
    </div>
  );
}
