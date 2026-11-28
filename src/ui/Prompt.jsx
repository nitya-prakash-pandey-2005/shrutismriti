import { useEffect, useRef } from "react";
import { say, stopSpeaking } from "../voice/speaker.js";
import { bcp, dirOf } from "../lib/i18n.js";

/**
 * What ShrutiSmriti says to the elder: shown large in their language, spoken aloud,
 * with an English line for the helper. onDone fires once, when speaking has finished.
 */
export default function Prompt({ code, k, text, en, onDone, autoplay = true }) {
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let alive = true;
    if (!autoplay) { done.current?.(); return undefined; }
    say({ code, key: k, text, bcp: bcp(code) }).then(() => { if (alive) done.current?.(); });
    return () => { alive = false; stopSpeaking(); };
  }, [code, k, text, autoplay]);

  return (
    <div className="prompt">
      <p className="say" lang={code} dir={dirOf(code)}>{text}</p>
      {code !== "en" && en && <p className="gloss" lang="en">{en}</p>}
      <button type="button" className="btn quiet small replay" onClick={() => say({ code, key: k, text, bcp: bcp(code) })}>
        Say it again
      </button>
    </div>
  );
}
