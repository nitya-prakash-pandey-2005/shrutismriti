import { useEffect, useState } from "react";
import { listChecks } from "../store/db.js";
import { getSession } from "../store/session.js";
import { go } from "../lib/router.js";

export default function Home() {
  const [count, setCount] = useState(null);
  const inProgress = getSession();
  useEffect(() => { listChecks().then((c) => setCount(c.length)); }, []);

  return (
    <div className="home">
      <section className="pitch">
        <p className="script" lang="hi">श्रुति स्मृति · सुनना और याद रखना</p>
        <h1>A hearing and memory check that needs no reading.</h1>
        <p className="lede">
          ShrutiSmriti runs WHO's healthy-ageing check entirely by voice, in the elder's own language.
          It finds hearing loss first, looks for treatable causes before any label, and sends each person to the help they are entitled to.
        </p>
        <dl className="facts">
          <div><b>56.5%</b><dd>of Indians over 60 never went to school. The usual memory test asks them to read and write.</dd></div>
          <div><b>8 minutes</b><dd>Hearing in noise, ten words, animal naming, mood, eating, seeing and a chair rise.</dd></div>
          <div><b>23</b><dd>languages listed: all 22 official languages of India, and English.</dd></div>
          <div><b>On this phone</b><dd>Results stay on the device. Speech is turned into text by the listening service you choose.</dd></div>
        </dl>
      </section>

      <section>
        {inProgress && (
          <div className="panel" style={{ marginBottom: 16 }}>
            <h3>A check is in progress</h3>
            <p className="muted">{inProgress.person?.name || "An elder"}, step {inProgress.step + 1} of 9.</p>
            <button type="button" className="btn" onClick={() => go("/check")}>Continue the check</button>
          </div>
        )}
        <button type="button" className="choice" onClick={() => go("/setup")}>
          <b>Start a check here</b>
          <span>For an ASHA or helper sitting with the elder. One phone, earphones for the hearing part.</span>
        </button>
        <button type="button" className="choice" onClick={() => go("/family")}>
          <b>Check a parent who lives far away</b>
          <span>Send a link. They take the check on their own phone, and the result comes back to you.</span>
        </button>
        <button type="button" className="choice" onClick={() => go("/elders")}>
          <b>My elders{count ? ` (${count} checks)` : ""}</b>
          <span>Earlier results, pending referrals and who is due for a recheck.</span>
        </button>
        <p className="muted small" style={{ marginTop: 18 }}>
          An awareness and referral check, not a diagnosis. Built on published methods: digits-in-noise, the 10/66 word list, WHO ICOPE, GDS-5 and CSI-D.
        </p>
      </section>
    </div>
  );
}
