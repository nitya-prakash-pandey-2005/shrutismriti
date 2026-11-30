import { useEffect, useState } from "react";
import { UserRound, User, Languages, Mic, AudioLines, Cloud, Pointer, Headphones, Gauge, Turtle, Play, RotateCcw, GraduationCap, Volume2 } from "lucide-react";
import { LANGS } from "../content/index.js";
import { newSession } from "../store/session.js";
import { getCheck } from "../store/db.js";
import { go } from "../lib/router.js";
import { hasWebSpeech } from "../voice/listen.js";
import { useHealth } from "../lib/health.js";
import { Screen, Field, Seg, Notice, InfoDisclosure, ActionBar, BigAction, IconTile } from "../ui/kit.jsx";

// One short line for the chosen way to answer. The full explanation sits behind the "?" row.
const VOICE_CAPTION = {
  flow: "Flow types what they say.",
  speech: "The phone listens.",
  server: "Sarvam writes it down.",
  tap: "The helper taps the answer.",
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
  const ageNum = Number(age);
  const ageBad = age !== "" && (ageNum < 40 || ageNum > 110);
  const ok = name.trim() && ageNum >= 40 && ageNum <= 110;

  const start = () => {
    newSession({
      person: { name: name.trim(), age: Number(age), gender, schooling, earphones },
      lang, mode, voice: chosenVoice,
      wordList: recheckOf ? (recheckOf.wordList === "alt" ? "main" : "alt") : "main",
      antiphasic, demo, voiceAdapt: pace === "on" ? true : null,
    });
    go("/check");
  };

  const title = mode === "family" ? "Your check" : recheckOf ? `Recheck: ${recheckOf.person.name}` : "New check";
  const voiceOptions = [
    { value: "flow", label: "Wispr Flow", icon: AudioLines },
    { value: "speech", label: "Phone listens", icon: Mic },
    ...(health?.stt ? [{ value: "server", label: "Sarvam", icon: Cloud }] : []),
    { value: "tap", label: "Helper taps", icon: Pointer },
  ];

  return (
    <Screen narrow icon={recheckOf ? RotateCcw : UserRound} title={title} hint={mode === "family" ? "Sent by your family" : null} className="setup">
      <section className="panel setup-sec">
        <div className="sec-head"><IconTile icon={User} /><h2>Elder</h2></div>
        <div className="nameage">
          <Field label="Name" htmlFor="nm">
            <input id="nm" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
          </Field>
          <Field label="Age" htmlFor="ag" hint={ageBad ? "40-110" : null}>
            <input id="ag" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, "").slice(0, 3))} aria-invalid={ageBad || undefined} />
          </Field>
        </div>
        <Field label="Gender">
          <Seg label="Gender" cols={3} value={gender} onChange={setGender} options={[{ value: "f", label: "Woman" }, { value: "m", label: "Man" }, { value: "o", label: "Other" }]} />
        </Field>
        <Field icon={GraduationCap} label="School">
          <Seg label="Schooling" cols={3} value={schooling} onChange={setSchooling} options={[{ value: "none", label: "None" }, { value: "1-5", label: "1-5 yrs" }, { value: "6+", label: "6+ yrs" }]} />
        </Field>
        <InfoDisclosure label="Why we ask about school">
          <p>Schooling sets fair expectations: each person is compared with others who had the same schooling.</p>
        </InfoDisclosure>
      </section>

      <section className="panel setup-sec">
        <div className="sec-head"><IconTile icon={Languages} tone="haldi" /><h2>Language</h2></div>
        <div className="langs" role="group" aria-label="Language">
          {LANGS.map((l) => (
            <button type="button" key={l.code} aria-pressed={lang === l.code} className={l.fallback ? "borrowed" : ""} onClick={() => setLang(l.code)}>
              <b lang={l.code} dir={l.dir || "ltr"}>{l.native}</b>
              <span>{l.name}</span>
            </button>
          ))}
        </div>
        {langInfo?.fallback && <Notice tone="warn">{langInfo.name} is asked in {LANGS.find((x) => x.code === langInfo.fallback).name} until a native speaker reviews it.</Notice>}
        {!langInfo?.fallback && langInfo?.review === "machine-draft" && <Notice>{langInfo.name} wording is a draft, not yet reviewed.</Notice>}
      </section>

      <section className="panel setup-sec">
        <div className="sec-head"><IconTile icon={Volume2} tone="ok" /><h2>Answering</h2></div>
        <Field hint={VOICE_CAPTION[chosenVoice]}>
          <Seg label="Voice input" cols={2} value={chosenVoice} onChange={setVoice} options={voiceOptions} />
        </Field>
        <InfoDisclosure label="How each way works">
          <p><b>Wispr Flow:</b> types what the elder says into the answer box. Best on a laptop or Android phone with Flow installed.</p>
          <p><b>Phone listens:</b> Chrome listens by itself in this language. No extra app needed.</p>
          <p><b>Sarvam:</b> writes down the speech on the server. Works in every Indian language Sarvam supports.</p>
          <p><b>Helper taps:</b> the helper taps what the elder said. Use when there is no microphone.</p>
        </InfoDisclosure>
        <Field icon={Headphones} label="Earphones">
          <Seg label="Earphones" cols={2} value={earphones ? "y" : "n"} onChange={(v) => setEarphones(v === "y")} options={[{ value: "y", label: "On", icon: Headphones }, { value: "n", label: "Not yet" }]} />
        </Field>
        <Field icon={Gauge} label="Voice pace">
          <Seg label="Voice pace" stack cols={2} value={pace} onChange={setPace} options={[{ value: "auto", label: "Automatic", icon: Gauge }, { value: "on", label: "Slower, louder", icon: Turtle }]} />
        </Field>
        <InfoDisclosure label="About the voice pace">
          <p>If the hearing check suggests difficulty, every later question is spoken more slowly and louder, and shown larger. The hearing test itself never changes.</p>
        </InfoDisclosure>
        <details className="more">
          <summary>More options</summary>
          <label className="check-row"><input type="checkbox" checked={antiphasic} onChange={(e) => setAntiphasic(e.target.checked)} /><span>Antiphasic hearing test (stereo earphones; more sensitive; Indian cutoff not yet validated)</span></label>
          <label className="check-row"><input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} /><span>Demo length (8 hearing rounds, for presentations only)</span></label>
        </details>
      </section>

      <ActionBar hint={ok ? null : "Add name and age 40-110"}>
        <BigAction icon={Play} label="Begin the check" disabled={!ok} onClick={start} />
      </ActionBar>
    </Screen>
  );
}
