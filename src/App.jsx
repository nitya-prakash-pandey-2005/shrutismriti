import { useRoute } from "./lib/router.js";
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

const NAV = [["/", "Home"], ["/setup", "New check"], ["/elders", "My elders"], ["/family", "Far away"]];

export default function App() {
  const { parts, query, path } = useRoute();
  const [section, arg] = parts;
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
  const here = `/${section || ""}`;

  return (
    <div className="shell">
      <header className="topbar">
        <a className="brand" href="#/"><img src="/icon.svg" alt="" width="32" height="32" /><b>ShrutiSmriti</b><span lang="hi">श्रुति स्मृति</span></a>
        <nav aria-label="Main">
          {NAV.map(([to, label]) => <a key={to} href={`#${to}`} aria-current={here === to ? "page" : undefined}>{label}</a>)}
        </nav>
      </header>
      <main id="main" data-path={path}><ErrorBoundary key={path}>{page}</ErrorBoundary></main>
      <footer className="footnote">ShrutiSmriti is an awareness and referral check, not a diagnosis. Results stay on this device. Built by voice with Wispr Flow.</footer>
    </div>
  );
}
