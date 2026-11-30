// A son or daughter in another city prepares a check link for a parent.
import { useState } from "react";
import { Send, UserRound, Link2, MessageCircle, Languages, GraduationCap } from "lucide-react";
import { LANGS } from "../content/index.js";
import { Screen, Field, Seg, LinkBox, BigAction, IconTile } from "../ui/kit.jsx";

export default function FamilyLink() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [lang, setLang] = useState("hi");
  const [schooling, setSchooling] = useState("none");
  const ok = name.trim() && Number(age) >= 40;
  const qs = new URLSearchParams({ name: name.trim(), age, lang, schooling, mode: "family" }).toString();
  const link = `${window.location.origin}${window.location.pathname}#/setup?${qs}`;
  const message = `Namaste. Please take this short hearing and memory check on your phone, with earphones. It speaks in your language: ${link}`;
  const at = ok ? 3 : 1;
  const flow = [[UserRound, "Details"], [Link2, "Link"], [Send, "Send"]];

  return (
    <Screen
      narrow
      icon={Send}
      tone="haldi"
      title="Check a parent far away"
      infoLabel="How it works"
      info={<>
        <p>They open the link on their own phone, put on earphones and answer by voice. At the end they press "Send the result back", and the result reaches you as a link. Nothing is stored on any server.</p>
        <p>Stay on a phone call with them while they take it, if you can. The hearing part needs earphones, and the call should not play through the same earphones.</p>
      </>}
      className="family"
    >
      <ol className="flow3" aria-label="Three steps">
        {flow.map(([Glyph, label], i) => (
          <li key={label} className={i + 1 < at ? "done" : i + 1 === at ? "now" : ""}>
            <IconTile icon={Glyph} tone={i + 1 === at ? "haldi" : "accent"} />
            <span>{label}</span>
          </li>
        ))}
      </ol>

      <section className="panel">
        <div className="nameage">
          <Field label="Parent's name" htmlFor="fn"><input id="fn" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></Field>
          <Field label="Age" htmlFor="fa"><input id="fa" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, "").slice(0, 3))} /></Field>
        </div>
        <Field icon={Languages} label="Language" htmlFor="fl">
          <select id="fl" value={lang} onChange={(e) => setLang(e.target.value)}>{LANGS.map((l) => <option key={l.code} value={l.code}>{l.native} ({l.name})</option>)}</select>
        </Field>
        <Field icon={GraduationCap} label="School">
          <Seg label="Schooling" cols={3} value={schooling} onChange={setSchooling} options={[{ value: "none", label: "None" }, { value: "1-5", label: "1-5 yrs" }, { value: "6+", label: "6+ yrs" }]} />
        </Field>
      </section>

      {ok && (
        <section className="panel family-link">
          <LinkBox value={link} label="Their link" />
          <BigAction icon={MessageCircle} label="Send on WhatsApp" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener" />
        </section>
      )}
    </Screen>
  );
}
