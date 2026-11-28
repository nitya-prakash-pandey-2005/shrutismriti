import { useEffect, useState } from "react";
import { LANGS } from "../content/index.js";
import { newSession } from "../store/session.js";
import { getCheck } from "../store/db.js";
import { go } from "../lib/router.js";
import { hasWebSpeech } from "../voice/listen.js";
import { useHealth } from "../lib/health.js";

const Seg = ({ value, onChange, options, label }) => (
  <div className="seg" role="group" aria-label={label}>
    {options.map(([v, l]) => <button type="button" key={v} aria-pressed={value === v} onClick={() => onChange(v)}>{l}</button>)}
  </div>
);

const VOICE_HELP = {
  flow: "Wispr Flow types what the elder says into the answer box. Best on a laptop or Android phone with Flow installed.",
  speech: "Chrome listens by itself in this language. No extra app needed.",
  server: "Sarvam writes down the speech on the server. Works in every Indian language Sarvam supports.",
  tap: "The helper taps what the elder said. Use when there is no microphone.",
};

export default function Setup({ query }) {
  const health = useHealth();
  const [name, setName] = useState(query.name || "");
  const [age, setAge] = useState(query.age || "");
  const [gender, setGender] = useState(query.gender || "");
  const [schooling, setSchooling] = useState(query.schooling || "none");
  const [lang, setLang] = useState(query.lang || "hi");
  const [voice, setVoice] = useState(query.voice || "");
  const [earphones, setEarphones] = useState(query.earphones === "1");
  const [demo, setDemo] = useState(query.demo === "1");
  const [antiphasic, setAntiphasic] = useState(false);
  const [pace, setPace] = useState(query.pace === "on" ? "on" : "auto");
  const [recheckOf, setRecheckOf] = useState(null);
  const mode = query.mode === "family" ? "family" : "asha";

  useEffect(() => {
    if (!query.recheck) return;
    getCheck(query.recheck).then((c) => {
      if (!c) return;
      setRecheckOf(c);
      setName(c.person.name); setAge(String(c.person.age || "")); setGender(c.person.gender || ""); setSchooling(c.person.schooling || "none"); setLang(c.lang);
    });
  }, [query.recheck]);

  const langInfo = LANGS.find((l) => l.code === lang);
  const defaultVoice = langInfo?.speech?.webSpeech && hasWebSpeech() ? "speech" : "flow";
  const chosenVoice = voice || defaultVoice;
  const ok = name.trim() && Number(age) >= 40 && Number(age) <= 110;

  const start = () => {
    newSession({
      person: { name: name.trim(), age: Number(age), gender, schooling, earphones },
      lang, mode, voice: chosenVoice,
      wordList: recheckOf ? (recheckOf.wordList === "alt" ? "main" : "alt") : "main",
      antiphasic, demo, voiceAdapt: pace === "on" ? true : null,
    });
    go("/check");
  };

  return (
    <div style={{ maxWidth: 820 }}>
      <h1>{mode === "family" ? "Your check" : recheckOf ? `Recheck: ${recheckOf.person.name}` : "Before we begin"}</h1>
      <p className="lede">{mode === "family" ? "Your family sent this link. A short check of hearing and memory, by voice." : "The helper fills this in. The elder answers everything else by voice."}</p>

      <div className="panel">
        <div className="cardhead"><span className="setupnum">1</span><h3>About the elder</h3></div>
        <div className="field"><label htmlFor="nm">Elder's name</label><input id="nm" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></div>
        <div className="field"><label htmlFor="ag">Age</label><input id="ag" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, "").slice(0, 3))} /></div>
        <div className="field"><label>Gender</label><Seg label="Gender" value={gender} onChange={setGender} options={[["f", "Woman"], ["m", "Man"], ["o", "Other"]]} /></div>
        <div className="field"><label>Years of school</label><Seg label="Schooling" value={schooling} onChange={setSchooling} options={[["none", "Never went"], ["1-5", "1 to 5 years"], ["6+", "6 years or more"]]} /></div>
        <p className="muted small">Schooling sets fair expectations: each person is compared with others who had the same schooling.</p>
      </div>

      <div className="panel">
        <div className="cardhead"><span className="setupnum">2</span><h3>Language</h3></div>
        <div className="field">
          <label>Language the elder speaks best</label>
          <div className="langs">
            {LANGS.map((l) => (
              <button type="button" key={l.code} aria-pressed={lang === l.code} className={l.fallback ? "borrowed" : ""} onClick={() => setLang(l.code)}>
                <b lang={l.code} dir={l.dir || "ltr"}>{l.native}</b>
                <span>{l.name}</span>
              </button>
            ))}
          </div>
        </div>
        {langInfo?.fallback && <p className="warnnote">* {langInfo.name} has no reviewed content yet. Questions will be asked in {LANGS.find((x) => x.code === langInfo.fallback).name} until a native speaker reviews them.</p>}
        {langInfo?.review === "machine-draft" && <p className="muted small">{langInfo.name} wording is a draft awaiting native-speaker review.</p>}
      </div>

      <div className="panel">
        <div className="cardhead"><span className="setupnum">3</span><h3>Voice and hearing</h3></div>
        <div className="field">
          <label>How will the elder answer?</label>
          <Seg label="Voice input" value={chosenVoice} onChange={setVoice} options={[["flow", "Wispr Flow"], ["speech", "Phone listens"], ...(health?.stt ? [["server", "Sarvam"]] : []), ["tap", "Helper taps"]]} />
          <p className="muted small">{VOICE_HELP[chosenVoice]}</p>
        </div>
        <div className="field">
          <label>Earphones for the hearing check</label>
          <Seg label="Earphones" value={earphones ? "y" : "n"} onChange={(v) => setEarphones(v === "y")} options={[["y", "Earphones on"], ["n", "Not yet"]]} />
        </div>
        <div className="field">
          <label>How ShrutiSmriti speaks</label>
          <Seg label="Voice pace" value={pace} onChange={setPace} options={[["auto", "Adjust after the hearing check"], ["on", "Slower and louder from the start"]]} />
          <p className="muted small">If the hearing check suggests difficulty, every later question is spoken more slowly and louder, and shown larger. The hearing test itself never changes.</p>
        </div>
        <details>
          <summary className="small">More options</summary>
          <label className="small" style={{ display: "flex", gap: 8, marginTop: 10 }}><input type="checkbox" checked={antiphasic} onChange={(e) => setAntiphasic(e.target.checked)} /> Antiphasic hearing test (stereo earphones; more sensitive; Indian cutoff not yet validated)</label>
          <label className="small" style={{ display: "flex", gap: 8, marginTop: 8 }}><input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} /> Demo length (8 hearing rounds, for presentations only)</label>
        </details>
      </div>

      <div className="row" style={{ marginTop: 20 }}>
        <button type="button" className="btn" disabled={!ok} onClick={start}>Begin the check</button>
        {!ok && <span className="muted small">Enter a name and an age between 40 and 110.</span>}
      </div>
    </div>
  );
}
