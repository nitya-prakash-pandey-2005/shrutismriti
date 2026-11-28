// Where the elder's answer comes in. Four ways, one result (text):
//  flow   - Wispr Flow types into the focused answer box (the main path; no code needed to call Flow)
//  speech - the browser's built-in recogniser, started and stopped automatically
//  server - recording sent to Sarvam speech-to-text (needs a server key)
//  tap    - the helper taps what was said (always available as a fallback)
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { hasWebSpeech, listenFor, recordAndTranscribe } from "../voice/listen.js";
import { bcp, dirOf } from "../lib/i18n.js";
import { useHealth } from "../lib/health.js";

const SETTLE = { digits: 900, yesno: 900, words: 2600, free: 2200, animals: null };
const SPEECH_MS = { digits: 7000, yesno: 6000, words: 30000, free: 12000, animals: 60000 };
const SERVER_MS = { digits: 4500, yesno: 3500, words: 15000, free: 8000, animals: 60000 };

const MicIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
);

const MODE_LABEL = { flow: "Wispr Flow", speech: "Phone listens", server: "Sarvam", tap: "Tap" };

const VoiceBox = forwardRef(function VoiceBox(
  { code, kind = "free", mode, onModeChange, armed = false, listenMs, onAnswer, onPartial, words = [], disabled = false },
  ref,
) {
  const health = useHealth();
  const [text, setText] = useState("");
  const [live, setLive] = useState(false);
  const [err, setErr] = useState("");
  const [tapped, setTapped] = useState([]);
  const handle = useRef(null);
  const settle = useRef(null);
  const answered = useRef(false);
  const textRef = useRef("");
  const area = useRef(null);
  const ms = listenMs ?? SPEECH_MS[kind];

  const finish = useCallback((value) => {
    if (answered.current) return;
    answered.current = true;
    clearTimeout(settle.current);
    handle.current?.stop?.();
    setLive(false);
    onAnswer?.(value ?? textRef.current);
  }, [onAnswer]);

  useImperativeHandle(ref, () => ({ finish: () => finish() }), [finish]);

  const update = (t) => {
    textRef.current = t;
    setText(t);
    onPartial?.(t);
  };

  const startSpeech = useCallback(() => {
    if (!hasWebSpeech()) { setErr("This browser cannot listen. Use Wispr Flow, Sarvam or tap."); return; }
    setErr("");
    setLive(true);
    const lastChange = { t: Date.now() };
    const h = listenFor({
      lang: bcp(code),
      ms,
      stopOnFinal: kind === "digits" || kind === "yesno",
      onText: (t) => {
        update(t);
        lastChange.t = Date.now();
        if (SETTLE[kind] && kind !== "digits" && kind !== "yesno") {
          clearTimeout(settle.current);
          settle.current = setTimeout(() => h.stop(), 3500);
        }
      },
      onError: (e) => setErr(e === "not-allowed" ? "The microphone is blocked. Allow it, or tap the answer." : e === "language-not-supported" ? "This browser cannot listen in this language. Use Wispr Flow or Sarvam." : `Listening problem: ${e}`),
    });
    handle.current = h;
    h.done.then((t) => { setLive(false); if (kind !== "animals") finish(t); });
  }, [code, kind, ms, finish]);

  const startServer = useCallback(async () => {
    setErr("");
    setLive(true);
    try {
      const t = await recordAndTranscribe({ lang: bcp(code), ms: listenMs ?? SERVER_MS[kind] });
      update(t);
      setLive(false);
      finish(t);
    } catch (e) {
      setLive(false);
      setErr(/key not set/.test(e.message) ? "Sarvam: key not set on the server. Choose another way." : e.message);
    }
  }, [code, kind, listenMs, finish]);

  // reset for every new question
  useEffect(() => {
    answered.current = false;
    textRef.current = "";
    setText("");
    setTapped([]);
    setErr("");
    return () => { clearTimeout(settle.current); handle.current?.stop?.(); };
  }, [armed, kind, code]);

  // start listening automatically once the prompt has been spoken
  useEffect(() => {
    if (!armed || disabled) return;
    if (mode === "speech") startSpeech();
    else if (mode === "server") startServer();
    else if (mode === "flow") area.current?.focus();
  }, [armed, mode, disabled]); // eslint-disable-line react-hooks/exhaustive-deps

  const onFlowInput = (e) => {
    const t = e.target.value;
    update(t);
    const wait = SETTLE[kind];
    if (wait == null) return;
    clearTimeout(settle.current);
    if (t.trim()) settle.current = setTimeout(() => finish(t), wait);
  };

  const tapDigit = (d) => {
    const next = [...tapped, d].slice(0, 3);
    setTapped(next);
    if (next.length === 3) setTimeout(() => finish(next.join(" ")), 250);
  };

  const toggleWord = (w) => setTapped((cur) => (cur.includes(w.id) ? cur.filter((x) => x !== w.id) : [...cur, w.id]));

  const modes = ["flow", "speech", ...(health?.stt ? ["server"] : []), "tap"];

  return (
    <div className={`voice${live ? " live" : ""}`}>
      {mode !== "tap" && (
        <div className="bar">
          {mode !== "flow" && (
            <button type="button" className="mic" disabled={disabled || live} onClick={() => (mode === "server" ? startServer() : startSpeech())} aria-label="Listen now">
              <span className="ring" aria-hidden="true" />
              <MicIcon />
            </button>
          )}
          <div className="state">
            {mode === "flow" && <>Answer box is ready for Wispr Flow<small>The elder speaks while Flow listens. Flow types the words here.</small></>}
            {mode === "speech" && (live ? <>Listening…<small>Speak now. It stops by itself.</small></> : <>Tap the microphone to listen<small>Chrome listens in this language.</small></>)}
            {mode === "server" && (live ? <>Recording…<small>Sarvam will write down what was said.</small></> : <>Tap the microphone to record</>)}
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
          <div className="flowhint">
            <span>Hold <kbd>Fn</kbd> on a laptop, or tap the Flow bubble on Android, then speak.</span>
            {kind !== "digits" && kind !== "yesno" && kind !== "animals" && <button type="button" className="btn small quiet" onClick={() => finish()}>Done</button>}
          </div>
        </>
      )}

      {(mode === "speech" || mode === "server") && <p className="heard" lang={code} dir={dirOf(code)} aria-live="polite">{text}</p>}

      {kind === "digits" && (
        <>
          <div className="pad" aria-label="Tap the three numbers heard">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button type="button" key={d} onClick={() => tapDigit(d)} disabled={disabled}>{d}</button>)}
          </div>
          <div className="tapped" aria-live="polite">{tapped.join(" ")}</div>
        </>
      )}

      {kind === "words" && mode === "tap" && (
        <>
          <div className="wordtick">
            {words.map((w) => <button type="button" key={w.id} aria-pressed={tapped.includes(w.id)} onClick={() => toggleWord(w)} lang={code}>{w.forms[0]}</button>)}
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <button type="button" className="btn" onClick={() => finish(words.filter((w) => tapped.includes(w.id)).map((w) => w.forms[0]).join(" "))}>Done</button>
          </div>
        </>
      )}

      {(kind === "free" || kind === "animals") && mode === "tap" && (
        <textarea aria-label="Type what was said" lang={code} dir={dirOf(code)} value={text} onChange={(e) => update(e.target.value)} placeholder="Type what was said…" />
      )}
      {kind === "free" && mode === "tap" && <div className="row" style={{ marginTop: 12 }}><button type="button" className="btn" onClick={() => finish()}>Done</button></div>}

      {err && <p className="warnnote" role="alert" style={{ marginTop: 12 }}>{err}</p>}

      {onModeChange && (
        <div className="modes" role="group" aria-label="How the answer is captured">
          {modes.map((m) => <button type="button" key={m} aria-pressed={mode === m} onClick={() => onModeChange(m)}>{MODE_LABEL[m]}</button>)}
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
