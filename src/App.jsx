import { useEffect, useState } from "react";
import { House, Mic, Users, Send, Activity, PlayCircle, Lock, Sun, Moon } from "lucide-react";
import { useRoute } from "./lib/router.js";
import { getTheme, setTheme } from "./lib/theme.js";
import { useSession } from "./store/session.js";
import { listChecks, latestByPerson } from "./store/db.js";
import { dueCount } from "./core/followup.js";
import Home from "./screens/Home.jsx";
import Setup from "./screens/Setup.jsx";
import Check from "./screens/Check.jsx";
import Result from "./screens/Result.jsx";
import DoctorNote from "./screens/DoctorNote.jsx";
import Elders from "./screens/Elders.jsx";
import FamilyLink from "./screens/FamilyLink.jsx";
import Received from "./screens/Received.jsx";
import SelfCheck from "./screens/SelfCheck.jsx";
import ErrorBoundary from "./ui/ErrorBoundary.jsx";

const TITLES = {
  "/": ["Home", "Hearing and memory, by voice"],
  "/setup": ["New check", "The helper fills this in once"],
  "/check": ["Check in progress", "The elder answers by voice"],
  "/result": ["Result", "Spoken in the elder's language"],
  "/note": ["Doctor's note", "Print or save as PDF"],
  "/elders": ["My elders", "Follow-ups and rechecks, on this phone"],
  "/family": ["Far away", "Send the check to a parent"],
  "/r": ["Result received", "Opened from a family link"],
  "/selfcheck": ["Hearing self-check", "For the team: test and retest"],
};

function useDue(path) {
  const [due, setDue] = useState(0);
  useEffect(() => {
    let alive = true;
    listChecks().then((all) => alive && setDue(dueCount(latestByPerson(all)))).catch(() => {});
    return () => { alive = false; };
  }, [path]);
  return due;
}

export default function App() {
  const { parts, query, path } = useRoute();
  const session = useSession();
  const [theme, setThemeState] = useState(getTheme);
  const [section, arg] = parts;
  const here = `/${section || ""}`;
  const due = useDue(path);

  let page;
  if (section === "setup") page = <Setup key={JSON.stringify(query)} query={query} />;
  else if (section === "check") page = <Check />;
  else if (section === "result" && arg) page = <Result id={arg} />;
  else if (section === "note" && arg) page = <DoctorNote id={arg} />;
  else if (section === "elders") page = <Elders />;
  else if (section === "family") page = <FamilyLink />;
  else if (section === "r" && arg) page = <Received code={arg} />;
  else if (section === "selfcheck") page = <SelfCheck />;
  else page = <Home />;

  const nav = [
    { group: "Check", items: [
      { to: "/", label: "Home", icon: House },
      { to: "/setup", label: "New check", icon: Mic },
      ...(session ? [{ to: "/check", label: "Check in progress", icon: PlayCircle }] : []),
    ] },
    { group: "Follow up", items: [
      { to: "/elders", label: "My elders", icon: Users, badge: due },
      { to: "/family", label: "Far away", icon: Send },
    ] },
    { group: "Team", items: [{ to: "/selfcheck", label: "Hearing self-check", icon: Activity }] },
  ];
  const tabs = [
    { to: "/", label: "Home", icon: House },
    { to: session ? "/check" : "/setup", label: session ? "Continue" : "Check", icon: session ? PlayCircle : Mic, match: ["/setup", "/check"] },
    { to: "/elders", label: "Elders", icon: Users, badge: due },
    { to: "/family", label: "Far away", icon: Send },
  ];
  const [title, sub] = TITLES[here] || TITLES["/"];
  const flip = () => { const t = theme === "night" ? "day" : "night"; setTheme(t); setThemeState(t); };
  const current = (it) => (it.match ? it.match.includes(here) : here === it.to) ? "page" : undefined;

  return (
    <div className="app">
      <aside className="side" aria-label="Main">
        <a className="brand" href="#/">
          <img src="/icon.svg" alt="" width="44" height="44" />
          <span><b>ShrutiSmriti</b><span lang="hi">श्रुति स्मृति</span></span>
        </a>
        {nav.map((g) => (
          <nav className="navgroup" key={g.group} aria-label={g.group}>
            <span className="kicker">{g.group}</span>
            {g.items.map((it) => (
              <a key={it.to} className="navlink" href={`#${it.to}`} aria-current={current(it)}>
                <it.icon size={20} aria-hidden="true" />{it.label}
                {it.badge ? <span className="badge due" aria-label={`${it.badge} follow-ups due`}>{it.badge}</span> : null}
              </a>
            ))}
          </nav>
        ))}
        <div className="foot">
          <button type="button" className="switch" role="switch" aria-checked={theme === "day"} onClick={flip}>
            <span className="track" aria-hidden="true" />Daylight mode
          </button>
          <p>An awareness and referral check, not a diagnosis. Built on Wispr Flow.</p>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <a className="mlogo" href="#/" aria-label="ShrutiSmriti home"><img src="/icon.svg" alt="" width="36" height="36" /></a>
          <div className="title"><b>{title}</b><span>{sub}</span></div>
          <span className="pill"><Lock size={14} aria-hidden="true" />Results stay on this phone</span>
          <button type="button" className="iconbtn" onClick={flip} aria-label={theme === "night" ? "Switch to daylight mode" : "Switch to night mode"}>
            {theme === "night" ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </header>
        <main id="main" className="content" data-path={path}><ErrorBoundary key={path}>{page}</ErrorBoundary></main>
        <footer className="footnote">ShrutiSmriti is an awareness and referral check, not a diagnosis. Results stay on this device. Built by voice with Wispr Flow.</footer>
      </div>

      <nav className="bottomnav" aria-label="Main">
        {tabs.map((t) => (
          <a key={t.label} href={`#${t.to}`} aria-current={current(t)}>
            <t.icon size={22} aria-hidden="true" />{t.label}
            {t.badge ? <span className="badge due">{t.badge}</span> : null}
          </a>
        ))}
      </nav>
    </div>
  );
}
