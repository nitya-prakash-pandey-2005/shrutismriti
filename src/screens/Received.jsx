// A result that arrived through a family link. The data travels inside the link; nothing is fetched or stored.
import { useEffect, useState } from "react";
import { Inbox, Ear, ListOrdered, PawPrint, Smile, Printer, House, UserRound, CalendarDays, Unlink } from "lucide-react";
import { decodeResult, validResult } from "../core/share.js";
import { routeInfo } from "../core/router.js";
import ResultView from "../ui/ResultView.jsx";
import { fmtDate } from "../ui/labels.js";
import { DIN_CUTOFF } from "../core/din.js";
import { go } from "../lib/router.js";
import { Screen, Stat, Chip, BigAction, IconTile, Loading } from "../ui/kit.jsx";

export default function Received({ code }) {
  const [r, setR] = useState(undefined);
  useEffect(() => { decodeResult(code).then((o) => setR(validResult(o))); }, [code]);
  // Browsers do not print the inside of a closed <details>, so open them all while printing
  // (route steps, the provisional-threshold note), then restore what the reader had.
  useEffect(() => {
    let opened = [];
    const before = () => {
      opened = [...document.querySelectorAll("main details:not([open])")];
      opened.forEach((d) => { d.open = true; });
    };
    const after = () => { opened.forEach((d) => { d.open = false; }); opened = []; };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => { window.removeEventListener("beforeprint", before); window.removeEventListener("afterprint", after); };
  }, []);
  if (r === undefined) return <Loading label="Opening" />;
  if (!r || !r.colour) {
    return (
      <section className="screen narrow">
        <div className="empty">
          <IconTile icon={Unlink} tone="muted" size="lg" />
          <h2 className="empty-title">This link is incomplete</h2>
          <p className="muted">Ask them to send it again.</p>
          <BigAction icon={House} label="Go home" onClick={() => go("/")} />
        </div>
      </section>
    );
  }
  const sc = r.scores || {};
  const trials = sc.trials || [];
  return (
    <Screen
      narrow
      icon={Inbox}
      title="Result received"
      hint={<span className="chiprow"><Chip icon={UserRound}>{r.name}, {r.age}</Chip><Chip icon={CalendarDays}>{fmtDate(r.at)}</Chip></span>}
      className="received"
    >
      <ResultView lang={r.lang} colour={r.colour} icope={r.icope} routes={(r.routes || []).map(routeInfo).filter(Boolean)} hearingRefer={r.hearingRefer} />

      <div className="stats stats4 noprint">
        <Stat icon={Ear} value={sc.srt == null ? "-" : `${sc.srt.toFixed(1)} dB`} label="Hearing" />
        <Stat icon={ListOrdered} value={`${trials.length ? trials[trials.length - 1] : "-"} / ${sc.delayed ?? "-"}`} label="Words of 10" tone="haldi" />
        <Stat icon={PawPrint} value={sc.animals ?? "-"} label="Animals" tone="ok" />
        <Stat icon={Smile} value={`${sc.gds5 ?? "-"} / 5`} label="Mood" tone="warn" />
      </div>

      <table className="scores print-only">
        <tbody>
          <tr><th scope="row">Hearing threshold</th><td>{sc.srt == null ? "not done" : `${sc.srt.toFixed(1)} dB (refer above ${DIN_CUTOFF})`}</td></tr>
          <tr><th scope="row">Words: trials / delayed</th><td>{trials.join(" / ") || "-"} / {sc.delayed ?? "-"} of 10</td></tr>
          <tr><th scope="row">Animals in 60 s</th><td>{sc.animals ?? "-"}</td></tr>
          <tr><th scope="row">Mood (GDS-5)</th><td>{sc.gds5 ?? "-"} of 5</td></tr>
        </tbody>
      </table>

      <div className="noprint">
        <BigAction icon={Printer} label="Print for the doctor" onClick={() => window.print()} />
      </div>
    </Screen>
  );
}
