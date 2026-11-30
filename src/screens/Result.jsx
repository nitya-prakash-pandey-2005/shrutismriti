import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarClock, CalendarDays, Stethoscope, Send, Mic, ClipboardCheck, UserRound, Users, Unlink } from "lucide-react";
import { getCheck } from "../store/db.js";
import { encodeResult } from "../core/share.js";
import { say, stopSpeaking, setVoiceProfile } from "../voice/speaker.js";
import { voiceProfile } from "../core/voiceprofile.js";
import FollowUpPlan from "../ui/FollowUpPlan.jsx";
import { pack, bcp } from "../lib/i18n.js";
import { go } from "../lib/router.js";
import ResultView from "../ui/ResultView.jsx";
import { VERDICT, fmtDate } from "../ui/labels.js";
import { Screen, Chip, ActionBar, BigAction, IconTile, Loading, Empty, LinkBox } from "../ui/kit.jsx";

export function sharePayload(c) {
  const s = c.summary;
  return {
    v: 1, name: c.person.name, age: c.person.age, lang: c.lang, at: c.finishedAt, colour: s.colour,
    hearingRefer: s.hearingRefer, concerns: s.concerns, routes: s.routes.map((r) => r.id),
    icope: Object.fromEntries(Object.entries(s.icope).map(([k, d]) => [k, { status: d.status, reasons: d.reasons }])),
    scores: s.scores,
  };
}

// The spoken verdict, then the hearing-care sentence when hearing was referred. Used for the auto-speak and "Hear again".
// `isCurrent` lets a newer run (or leaving the page) cancel the rest of an older run, so the two
// sentences never interleave or play on the next page.
async function speakVerdict(c, isCurrent) {
  const p = pack(c.lang);
  const how = await say({ code: c.lang, key: VERDICT[c.summary.colour].key, text: p.prompts[VERDICT[c.summary.colour].key], bcp: bcp(c.lang) });
  if (how === "stopped" || !isCurrent()) return;
  if (c.summary.hearingRefer) await say({ code: c.lang, key: "hearingCare", text: p.prompts.hearingCare, bcp: bcp(c.lang) });
}

export default function Result({ id }) {
  const [c, setC] = useState(undefined);
  const [link, setLink] = useState("");
  const runId = useRef(0);
  useEffect(() => { getCheck(id).then(setC); }, [id]);

  useEffect(() => {
    if (!c) return undefined;
    setVoiceProfile(voiceProfile(c));
    const run = ++runId.current;
    speakVerdict(c, () => runId.current === run);
    return () => { runId.current++; stopSpeaking(); setVoiceProfile(); };
  }, [c?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const replay = useCallback(() => {
    if (!c) return;
    const run = ++runId.current;
    stopSpeaking();
    speakVerdict(c, () => runId.current === run);
  }, [c]);

  if (c === undefined) return <Loading />;
  if (!c) {
    return (
      <section className="screen narrow">
        <Empty icon={Unlink} title="Result not found" action={<BigAction icon={Users} label="My elders" onClick={() => go("/elders")} />} />
      </section>
    );
  }

  const s = c.summary;
  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/r/${await encodeResult(sharePayload(c))}`;
    setLink(url);
    const text = `ShrutiSmriti check for ${c.person.name}: ${VERDICT[s.colour].label}. Open: ${url}`;
    if (navigator.share) navigator.share({ title: "ShrutiSmriti result", text, url }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  const actions = (
    <ActionBar>
      <BigAction icon={Stethoscope} label="Doctor's note" onClick={() => go(`/note/${c.id}`)} />
      <BigAction icon={Send} variant="ghost" label={c.mode === "family" ? "Send the result back to family" : "Send to family"} onClick={share} />
    </ActionBar>
  );

  return (
    <Screen
      narrow
      icon={ClipboardCheck}
      title={c.person.name}
      hint={<span className="chiprow"><Chip icon={UserRound}>{c.person.age} years</Chip><Chip icon={CalendarDays}>{fmtDate(c.finishedAt)}</Chip></span>}
      className="result"
    >
      <ResultView lang={c.lang} colour={s.colour} icope={s.icope} routes={s.routes} hearingRefer={s.hearingRefer} onReplay={replay} actions={actions} />
      {link && <LinkBox value={link} />}
      <div className="sectionhead"><IconTile icon={CalendarClock} tone="haldi" /><h3>Follow-up</h3></div>
      <FollowUpPlan check={c} onChange={setC} />
      <div className="noprint result-new">
        <BigAction icon={Mic} variant="quiet" label="New check" onClick={() => go("/setup")} />
      </div>
    </Screen>
  );
}
