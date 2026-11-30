import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { Icon } from "./kit.jsx";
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
  const root = useRef(null);
  const [speaking, setSpeaking] = useState(false);

  const call = useRef(0);
  const speak = () => {
    const mine = ++call.current;
    setSpeaking(true);
    return say({ code, key: k, text, bcp: bcp(code), id: owner.current }).then((how) => {
      if (!alive.current) return;
      if (mine === call.current) setSpeaking(false); // a newer "Say it again" owns the highlight now
      if (how !== "stopped" && !fired.current) { fired.current = true; done.current?.(); }
    });
  };

  useEffect(() => {
    alive.current = true;
    fired.current = false;
    if (!autoplay) { fired.current = true; done.current?.(); }
    else speak();
    const id = owner.current;
    return () => { alive.current = false; stopSpeaking(id); };
  }, [code, k, text, autoplay]); // eslint-disable-line react-hooks/exhaustive-deps

  // Bring the new question into view (gently, and not at all with reduced motion).
  useEffect(() => {
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    root.current?.scrollIntoView?.({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }, [k, text]);

  return (
    <div className="prompt" ref={root}>
      <p className="say" lang={code} dir={dirOf(code)}>{text}</p>
      {code !== "en" && en && <p className="gloss" lang="en">{en}</p>}
      <button type="button" className={`btn quiet replay${speaking ? " speaking" : ""}`} onClick={speak}>
        <Icon as={Volume2} size="m" />
        <span>Say it again</span>
      </button>
    </div>
  );
}
