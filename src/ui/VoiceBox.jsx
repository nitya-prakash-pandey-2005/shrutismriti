// Where the elder's answer comes in. Four ways, one result (text):
//  flow   - Wispr Flow types into the focused answer box (the main path; no code needed to call Flow)
//  speech - the browser's built-in recogniser, started and stopped automatically
//  server - recording sent to Sarvam speech-to-text (needs a server key)
//  tap    - the helper taps what was said (always available as a fallback)
//
// Rules that keep scores honest:
//  - a listening failure is never an answer: it shows the problem and switches to tapping;
//  - each listen has a token, so an old listener that ends late can never answer the next question;
//  - word recall waits through pauses; digits finish as soon as three are heard.
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { hasWebSpeech, listenFor, startRecording } from "../voice/listen.js";
import { bcp, dirOf } from "../lib/i18n.js";
import { useHealth } from "../lib/health.js";
import { AudioLines, Mic, Cloud, Hand, Check, Loader } from "lucide-react";
import { InfoDisclosure, Notice, BigAction } from "./kit.jsx";

// Flow: wait this long after the last typed change before answering (null = only the Done button).
const FLOW_SETTLE = { digits: 900, yesno: 900, words: null, free: null, animals: null };
// Browser listening: give up after this long; and stop after this much silence once something was heard.
const SPEECH_MS = { digits: 8000, yesno: 6000, words: 40000, free: 15000, animals: 60000 };
const SPEECH_SILENCE = { digits: 2500, yesno: null, words: 9000, free: 5000, animals: null };
const SERVER_MS = { digits: 4500, yesno: 3500, words: 20000, free: 8000, animals: 60000 };

const FAIL_TEXT = {
  "not-allowed": "The microphone is blocked here (or the page is not on https).",
  "service-not-allowed": "This browser does not allow speech listening here.",
  "language-not-supported": "This browser cannot listen in this language.",
  "audio-capture": "No microphone was found.",
  network: "Listening needs the internet and the connection dropped.",
  "no-web-speech": "This browser cannot listen.",
};

const MicIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
);

const MODE_LABEL = { flow: "Wispr Flow", speech: "Phone listens", server: "Sarvam", tap: "Tap" };
const MODE_ICON = { flow: AudioLines, speech: Mic, server: Cloud, tap: Hand };

const VoiceBox = forwardRef(function VoiceBox(
  { code, kind = "free", mode, onModeChange, armed = false, listenMs, onAnswer, onPartial, words = [], disabled = false, isComplete },
  ref,
) {
  const health = useHealth();
  const [text, setText] = useState("");
  const [live, setLive] = useState(false);
  const [closing, setClosing] = useState(false);
  const [err, setErr] = useState("");
  const [tapped, setTapped] = useState([]);
  const handle = useRef(null);
  const token = useRef(0);
  const timers = useRef({});
  const answered = useRef(false);
  const liveRef = useRef(false);
  const textRef = useRef("");
  const lastInput = useRef(0);
  const area = useRef(null);
  const onAnswerRef = useRef(onAnswer);
  onAnswerRef.current = onAnswer;

  const clearTimers = () => { Object.values(timers.current).forEach(clearTimeout); clearInterval(timers.current.grace); timers.current = {}; };
  const setLiveBoth = (v) => { liveRef.current = v; setLive(v); };

  const deliver = useCallback((value) => {
    if (answered.current) return;
    answered.current = true;
    clearTimers();
    token.current++;
    handle.current?.stop?.();
    setLiveBoth(false);
    setClosing(false);
    onAnswerRef.current?.(value ?? textRef.current);
  }, []);

  const failed = useCallback((reason) => {
    token.current++;
    handle.current = null;
    setLiveBoth(false);
    setErr(`${FAIL_TEXT[reason] || `Listening problem: ${reason}.`} Switched to tapping. Wispr Flow also works.`);
    onModeChange?.("tap");
  }, [onModeChange]);

  /**
   * finish(): end the answer now. In Sarvam mode it stops the recording and waits for the transcript.
   * finish(undefined, { graceMs }): in Flow mode, wait for a late paste (Flow types after Fn is released).
   */
  const finish = useCallback((value, { graceMs = 0 } = {}) => {
    if (answered.current) return;
    if (value === undefined && mode === "server" && liveRef.current) { setClosing(true); handle.current?.stop?.(); return; }
    if (value === undefined && mode === "flow" && graceMs > 0) {
      setClosing(true);
      const started = Date.now();
      clearInterval(timers.current.grace);
      timers.current.grace = setInterval(() => {
        const quiet = Date.now() - Math.max(lastInput.current, started);
        if (quiet >= 2500 || Date.now() - started >= graceMs) deliver();
      }, 250);
      return;
    }
    deliver(value);
  }, [mode, deliver]);

  useImperativeHandle(ref, () => ({ finish }), [finish]);

  const update = (t) => {
    textRef.current = t;
    lastInput.current = Date.now();
    setText(t);
    onPartial?.(t);
  };

  const startSpeech = useCallback(() => {
    if (!hasWebSpeech()) { failed("no-web-speech"); return; }
    setErr("");
    setLiveBoth(true);
    const mine = ++token.current;
    const silence = SPEECH_SILENCE[kind];
    const h = listenFor({
      lang: bcp(code),
      ms: listenMs ?? SPEECH_MS[kind],
      stopOnFinal: kind === "yesno",
      onText: (t) => {
        if (mine !== token.current) return;
        update(t);
        if (kind === "digits" && isComplete?.(t)) { h.stop(); return; }
        if (silence && t.trim()) {
          clearTimeout(timers.current.silence);
          timers.current.silence = setTimeout(() => h.stop(), silence);
        }
      },
    });
    handle.current = h;
    h.done.then(({ text: t, error }) => {
      if (mine !== token.current) return; // a newer listen, an unmount or a mode switch: ignore
      if (error) { failed(error); return; }
      setLiveBoth(false);
      if (kind === "animals") return; // the minute decides when animals end
      deliver(t);
    });
  }, [code, kind, listenMs, isComplete, deliver, failed]); // eslint-disable-line react-hooks/exhaustive-deps

  const startServer = useCallback(() => {
    setErr("");
    setLiveBoth(true);
    const mine = ++token.current;
    const h = startRecording({ lang: bcp(code), ms: listenMs ?? SERVER_MS[kind] });
    handle.current = h;
    h.result.then((t) => {
      if (mine !== token.current) return;
      update(t);
      deliver(t);
    }).catch((e) => {
      if (mine !== token.current) return;
      failed(/key not set/.test(e.message) ? "Sarvam: key not set on the server" : e.message);
    });
  }, [code, kind, listenMs, deliver, failed]); // eslint-disable-line react-hooks/exhaustive-deps

  // reset for every new question
  useEffect(() => {
    answered.current = false;
    textRef.current = "";
    setText("");
    setTapped([]);
    setClosing(false);
  }, [armed, kind, code]);

  // listen once the prompt has been spoken; stop the old listener on mode change or unmount
  useEffect(() => {
    if (!armed || disabled) return undefined;
    if (mode === "speech") startSpeech();
    else if (mode === "server") startServer();
    else if (mode === "flow") area.current?.focus();
    return () => {
      token.current++;
      clearTimers();
      handle.current?.abort?.();
      handle.current?.stop?.();
      handle.current = null;
      setLiveBoth(false);
    };
  }, [armed, mode, disabled]); // eslint-disable-line react-hooks/exhaustive-deps

  // nothing may answer after the box is gone
  useEffect(() => () => { answered.current = true; }, []);

  const onFlowInput = (e) => {
    const t = e.target.value;
    update(t);
    const wait = FLOW_SETTLE[kind];
    clearTimeout(timers.current.settle);
    if (wait != null && t.trim()) {
      const incomplete = kind === "digits" && isComplete && !isComplete(t);
      timers.current.settle = setTimeout(() => deliver(t), incomplete ? 3000 : wait);
    }
  };

  const tapDigit = (d) => {
    const nextTaps = [...tapped, d].slice(0, 3);
    setTapped(nextTaps);
    if (nextTaps.length === 3) setTimeout(() => deliver(nextTaps.join(" ")), 250);
  };

  const toggleWord = (w) => setTapped((cur) => (cur.includes(w.id) ? cur.filter((x) => x !== w.id) : [...cur, w.id]));
  const modes = ["flow", "speech", ...(health?.stt ? ["server"] : []), "tap"];
  const showDone = (mode === "flow" || mode === "speech" || mode === "server") && (kind === "words" || kind === "free");

  const bare = mode === "tap" && kind === "yesno";

  return (
    <div className={`voice${live ? " live" : ""}${bare ? " bare" : ""}`}>
      {mode !== "tap" && (
        <div className="bar">
          {mode !== "flow" && (
            <button type="button" className="mic" disabled={disabled || live} onClick={() => (mode === "server" ? startServer() : startSpeech())} aria-label="Listen now">
              <span className="ring" aria-hidden="true" />
              <MicIcon />
            </button>
          )}
          <div className="state" aria-live="polite">
            {closing && <Loader size={20} aria-hidden="true" className="spin-ico" />}
            {closing && (mode === "flow" ? "Release Flow now" : "Writing it down")}
            {!closing && mode === "flow" && "Ready for Flow"}
            {!closing && mode === "speech" && (live ? "Listening" : "Tap to speak")}
            {!closing && mode === "server" && (live ? "Recording" : "Tap to speak")}
          </div>
        </div>
      )}

      {mode === "flow" && (
        <>
          <textarea
            ref={area}
            aria-label="Answer, typed by Wispr Flow"
            lang={code}
            dir={dirOf(code)}
            value={text}
            onChange={onFlowInput}
            disabled={disabled}
            placeholder="Flow types here…"
          />
          <InfoDisclosure label="How to use Flow" className="flowhint">
            <p>Hold <kbd>Fn</kbd> on a laptop, or tap the Flow bubble on Android, then speak. The elder speaks while Flow listens, and Flow types the words here.</p>
            {closing && <p>Release Wispr Flow now so it can type the last words.</p>}
          </InfoDisclosure>
        </>
      )}

      {(mode === "speech" || mode === "server") && <p className="heard" lang={code} dir={dirOf(code)} aria-live="polite">{text}</p>}
      {showDone && <div className="voice-done"><BigAction icon={Check} className="done" onClick={() => finish()}>Done: they have finished</BigAction></div>}

      {kind === "digits" && (
        <>
          <div className="pad" aria-label="Tap the three numbers heard">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button type="button" key={d} onClick={() => tapDigit(d)} disabled={disabled}>{d}</button>)}
          </div>
          <div className="tapped" role="status" aria-live="polite">
            {[0, 1, 2].map((i) => <span key={i} className={tapped[i] ? "got" : ""}>{tapped[i] ?? ""}</span>)}
          </div>
        </>
      )}

      {kind === "words" && mode === "tap" && (
        <>
          <div className="wordtick">
            {words.map((w) => (
              <button type="button" key={w.id} aria-pressed={tapped.includes(w.id)} onClick={() => toggleWord(w)} lang={code}>
                <span className="wt-word">{w.forms[0]}</span>
                <Check size={18} aria-hidden="true" className="wt-tick" />
              </button>
            ))}
          </div>
          <div className="voice-done">
            <BigAction icon={Check} className="done" onClick={() => deliver(words.filter((w) => tapped.includes(w.id)).map((w) => w.forms[0]).join(" "))}>Done</BigAction>
          </div>
        </>
      )}

      {(kind === "free" || kind === "animals") && mode === "tap" && (
        <textarea aria-label="Type what was said" lang={code} dir={dirOf(code)} value={text} onChange={(e) => update(e.target.value)} placeholder="Type what was said…" />
      )}
      {kind === "free" && mode === "tap" && <div className="voice-done"><BigAction icon={Check} className="done" onClick={() => deliver()}>Done</BigAction></div>}

      {err && <Notice tone="warn" role="alert" className="voice-err">{err}</Notice>}

      {onModeChange && (
        <div className="modes" role="group" aria-label="How the answer is captured">
          {modes.map((m) => {
            const I = MODE_ICON[m];
            return <button type="button" key={m} aria-pressed={mode === m} onClick={() => { setErr(""); onModeChange(m); }}><I size={20} aria-hidden="true" />{MODE_LABEL[m]}</button>;
          })}
        </div>
      )}
    </div>
  );
});

export default VoiceBox;

/** Yes / No / Don't know buttons, always available next to voice. */
export function YesNoButtons({ ui, onPick, disabled }) {
  return (
    <div className="yesno">
      <button type="button" className="yes" disabled={disabled} onClick={() => onPick("yes")}>{ui?.yes || "Yes"}{ui?.yes && ui.yes !== "Yes" ? " · Yes" : ""}</button>
      <button type="button" className="no" disabled={disabled} onClick={() => onPick("no")}>{ui?.no || "No"}{ui?.no && ui.no !== "No" ? " · No" : ""}</button>
      <button type="button" className="dk" disabled={disabled} onClick={() => onPick(null)}>Not sure</button>
    </div>
  );
}
