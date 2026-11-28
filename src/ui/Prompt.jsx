import { useEffect, useRef } from "react";
import { say, stopSpeaking } from "../voice/speaker.js";
import { bcp, dirOf } from "../lib/i18n.js";

/**
 * What ShrutiSmriti says to the elder: shown large in their language, spoken aloud,
 * with an English line for the helper. onDone fires once, when speaking has finished naturally
 * (after "Say it again", it fires when the repeat finishes). Unmounting stops only this prompt's speech.
 */
export default function Prompt({ code, k, text, en, onDone, autoplay = true }) {
  const done = useRef(onDone);
  done.current = onDone;
  const owner = useRef({});
  const fired = useRef(false);
  const alive = useRef(true);

  const speak = () =>
    say({ code, key: k, text, bcp: bcp(code), id: owner.current }).then((how) => {
      if (alive.current && how !== "stopped" && !fired.current) { fired.current = true; done.current?.(); }
    });

  useEffect(() => {
    alive.current = true;
    fired.current = false;
    if (!autoplay) { fired.current = true; done.current?.(); }
    else speak();
    const id = owner.current;
    return () => { alive.current = false; stopSpeaking(id); };
  }, [code, k, text, autoplay]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="prompt">
      <p className="say" lang={code} dir={dirOf(code)}>{text}</p>
      {code !== "en" && en && <p className="gloss" lang="en">{en}</p>}
      <button type="button" className="btn quiet small replay" onClick={speak}>
        Say it again
      </button>
    </div>
  );
}
