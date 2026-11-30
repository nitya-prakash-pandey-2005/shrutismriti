import { useEffect, useState } from "react";
import { House, Mic, Users, Send, Activity, CirclePlay, Lock, Sun, Moon, Stethoscope, ClipboardCheck, Inbox } from "lucide-react";
import { Icon } from "./ui/kit.jsx";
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
  "/": ["Home", House],
  "/setup": ["New check", Mic],
  "/check": ["Checking", CirclePlay],
  "/result": ["Result", ClipboardCheck],
  "/note": ["Doctor's note", Stethoscope],
  "/elders": ["My elders", Users],
  "/family": ["Far away", Send],
  "/r": ["Received", Inbox],
  "/selfcheck": ["Self-check", Activity],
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
    [
      { to: "/", label: "Home", icon: House },
      { to: "/setup", label: "New check", icon: Mic },
      ...(session ? [{ to: "/check", label: "Check in progress", icon: CirclePlay }] : []),
    ],
    [
      { to: "/elders", label: "My elders", icon: Users, badge: due },
      { to: "/family", label: "Far away", icon: Send },
    ],
    [{ to: "/selfcheck", label: "Hearing self-check", icon: Activity }],
  ];
  const tabs = [
    { to: "/", label: "Home", icon: House },
    { to: session ? "/check" : "/setup", label: session ? "Continue" : "Check", icon: session ? CirclePlay : Mic, match: ["/setup", "/check"], hero: true },
    { to: "/elders", label: "Elders", icon: Users, badge: due },
    { to: "/family", label: "Far away", icon: Send },
  ];
  const [title, TitleIcon] = TITLES[here] || TITLES["/"];
  const flip = () => { const t = theme === "night" ? "day" : "night"; setTheme(t); setThemeState(t); };
  const current = (it) => (it.match ? it.match.includes(here) : here === it.to) ? "page" : undefined;
  const themeLabel = theme === "night" ? "Switch to daylight mode" : "Switch to night mode";

  return (
    <div className="app" data-route={here}>
      <aside className="side" aria-label="Main">
        <a className="brand" href="#/">
          <img src="/icon.svg" alt="" width="44" height="44" />
          <span><b>ShrutiSmriti</b><span lang="hi">श्रुति स्मृति</span></span>
        </a>
        <nav className="navgroup" aria-label="Pages">
          {nav.map((items, gi) => (
            <div className="navset" key={gi}>
              {gi > 0 && <hr className="navsep" />}
              {items.map((it) => (
                <a key={it.to} className="navlink" href={`#${it.to}`} aria-current={current(it)}>
                  <Icon as={it.icon} size="m" />{it.label}
                  {it.badge ? <span className="badge due" aria-label={`${it.badge} follow-ups due`}>{it.badge}</span> : null}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="foot">
          <button type="button" className="switch" role="switch" aria-checked={theme === "day"} onClick={flip}>
            <Icon as={Sun} size="m" className="sw-ico" /><span className="track" aria-hidden="true" /><span className="sw-label">Daylight</span>
          </button>
          <span className="lockline"><Icon as={Lock} size="s" />On this phone</span>
          <span className="credit">Built on Wispr Flow</span>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <a className="mlogo" href="#/" aria-label="ShrutiSmriti home"><img src="/icon.svg" alt="" width="40" height="40" /></a>
          <span className="tbicon" aria-hidden="true"><Icon as={TitleIcon} size="m" /></span>
          <div className="title"><b>{title}</b></div>
          <span className="pill" title="Results stay on this phone"><Icon as={Lock} size="s" /><span className="pill-t">Results stay on this phone</span></span>
          <button type="button" className="iconbtn" onClick={flip} aria-label={themeLabel} title={themeLabel}>
            {theme === "night" ? <Icon as={Sun} size="m" /> : <Icon as={Moon} size="m" />}
          </button>
        </header>
        <main id="main" className="content" data-path={path}><ErrorBoundary key={path}>{page}</ErrorBoundary></main>
        <footer className="footnote">Awareness and referral check, not a diagnosis. Built on Wispr Flow.</footer>
      </div>

      <nav className="bottomnav" aria-label="Main">
        {tabs.map((t) => (
          <a key={t.label} href={`#${t.to}`} aria-current={current(t)} className={t.hero ? "hero-tab" : undefined}>
            <span className="tab-ic"><Icon as={t.icon} size={t.hero ? "l" : "m"} /></span>
            <span className="tab-l">{t.label}</span>
            {t.badge ? <span className="badge due" aria-label={`${t.badge} follow-ups due`}>{t.badge}</span> : null}
          </a>
        ))}
      </nav>
    </div>
  );
}
