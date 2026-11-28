// A son or daughter in another city prepares a check link for a parent.
import { useState } from "react";
import { LANGS } from "../content/index.js";

export default function FamilyLink() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [lang, setLang] = useState("hi");
  const [schooling, setSchooling] = useState("none");
  const ok = name.trim() && Number(age) >= 40;
  const qs = new URLSearchParams({ name: name.trim(), age, lang, schooling, mode: "family", voice: "speech" }).toString();
  const link = `${window.location.origin}${window.location.pathname}#/setup?${qs}`;
  const message = `Namaste. Please take this short hearing and memory check on your phone, with earphones. It speaks in your language: ${link}`;

  return (
    <div style={{ maxWidth: 760 }}>
      <h1>Check a parent who lives far away</h1>
      <p className="lede">They open the link on their own phone, put on earphones and answer by voice. At the end they press "Send the result back", and the result reaches you as a link. Nothing is stored on any server.</p>
      <div className="panel">
        <div className="field"><label htmlFor="fn">Parent's name</label><input id="fn" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="field"><label htmlFor="fa">Age</label><input id="fa" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, "").slice(0, 3))} /></div>
        <div className="field"><label htmlFor="fl">Their language</label>
          <select id="fl" value={lang} onChange={(e) => setLang(e.target.value)}>{LANGS.map((l) => <option key={l.code} value={l.code}>{l.native} ({l.name})</option>)}</select>
        </div>
        <div className="field"><label htmlFor="fs">Years of school</label>
          <select id="fs" value={schooling} onChange={(e) => setSchooling(e.target.value)}><option value="none">Never went</option><option value="1-5">1 to 5 years</option><option value="6+">6 years or more</option></select>
        </div>
      </div>
      {ok && (
        <div className="panel">
          <h3>Their link</h3>
          <p className="small" style={{ wordBreak: "break-all" }}>{link}</p>
          <div className="row">
            <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener">Send on WhatsApp</a>
            <button type="button" className="btn ghost" onClick={() => navigator.clipboard?.writeText(link)}>Copy link</button>
          </div>
          <p className="muted small" style={{ marginTop: 10 }}>Stay on a phone call with them while they take it, if you can. The hearing part needs earphones, and the call should not play through the same earphones.</p>
        </div>
      )}
    </div>
  );
}
