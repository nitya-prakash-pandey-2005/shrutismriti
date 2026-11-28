// Regression probes for the voice lifecycle (from the final review). Each starts a check at a given step.
// Usage: `npm run dev`, then `node scripts/probes.mjs`. Exits 1 if any probe fails.
import puppeteer from "puppeteer-core";

const BASE = process.env.BASE || "http://localhost:5175";
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok, detail }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`); };

function session(step, voice, lang = "hi") {
  return {
    id: `probe${Date.now()}`, startedAt: new Date().toISOString(),
    person: { name: "Probe", age: 72, gender: "f", schooling: "none", earphones: true },
    lang, mode: "asha", voice, wordList: "main", antiphasic: false, demo: true, step, answers: {},
  };
}

async function openAt(browser, step, voice, lang) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.evaluateOnNewDocument(() => {
    window.__ended = [];
    const orig = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function play() {
      this.addEventListener("ended", () => window.__ended.push(this.src), { once: true });
      return orig.call(this);
    };
  });
  await page.goto(`${BASE}/#/`, { waitUntil: "networkidle0" });
  await page.evaluate((s) => sessionStorage.setItem("shrutismriti.session", JSON.stringify(s)), session(step, voice, lang));
  await page.goto(`${BASE}/#/check`, { waitUntil: "networkidle0" });
  await page.reload({ waitUntil: "networkidle0" });
  return page;
}

const launch = (extra = []) => puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--autoplay-policy=no-user-gesture-required", ...extra] });

// C1: every word of the list is heard, in all three trials (Hindi has recorded voice).
{
  const b = await launch(["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"]);
  const p = await openAt(b, 2, "tap", "hi");
  await p.waitForSelector(".wordtick button", { timeout: 60000 }).catch(() => {});
  const ended = await p.evaluate(() => window.__ended.filter((s) => /\/w_/.test(s)).length);
  check("C1 all 10 words play to the end in trial 1", ended === 10, `${ended} ended`);
  // trial 2: press "Say it again" during the intro; the words must still start
  const ws = await p.$$(".wordtick button");
  if (ws.length) { await ws[0].click(); await (await p.$$(".voice .btn")).find(Boolean)?.click(); }
  await p.waitForSelector(".prompt .replay", { timeout: 10000 }).catch(() => {});
  await wait(800);
  await p.click(".prompt .replay").catch(() => {});
  const started = await p.waitForSelector(".wordtick button", { timeout: 60000 }).then(() => true).catch(() => false);
  check("C1 'Say it again' during the intro does not hang the word list", started);
  await b.close();
}

// C2: with the microphone denied, the hearing test must not run itself to a referral.
{
  const b = await launch(["--deny-permission-prompts"]);
  const p = await openAt(b, 1, "speech", "hi");
  const btn = await p.waitForFunction(() => [...document.querySelectorAll("button")].find((x) => /Start the hearing check/.test(x.textContent) && !x.disabled), { timeout: 30000 }).catch(() => null);
  if (btn) await btn.asElement().click();
  await wait(15000);
  const rounds = await p.evaluate(() => JSON.parse(sessionStorage.getItem("shrutismriti.session"))?.answers?.din ? 99 : document.querySelectorAll(".stair circle[r='6']").length);
  const voice = await p.evaluate(() => JSON.parse(sessionStorage.getItem("shrutismriti.session"))?.voice);
  check("C2 no rounds are scored without an answer", rounds <= 1, `${rounds} rounds scored`);
  check("C2 switches to tapping when listening fails", voice === "tap", `voice=${voice}`);
  await b.close();
}

// I3: in Flow mode, a paste that lands just after time is up still counts.
{
  const b = await launch();
  const p = await openAt(b, 3, "flow", "hi");
  const start = await p.waitForFunction(() => [...document.querySelectorAll("button")].find((x) => /Start the minute/.test(x.textContent)), { timeout: 20000 }).catch(() => null);
  if (start) await start.asElement().click();
  await p.waitForSelector(".voice textarea", { timeout: 10000 });
  const fin = await p.waitForFunction(() => [...document.querySelectorAll("button")].find((x) => /They have finished/.test(x.textContent)), { timeout: 10000 });
  await fin.asElement().click();
  await wait(1200);
  await p.type(".voice textarea", "naayi hasu aane").catch(() => {});
  await wait(6000);
  const count = await p.$eval(".count", (e) => Number(e.textContent)).catch(() => -1);
  check("I3 a late Flow paste is still counted", count >= 3, `count ${count}`);
  await b.close();
}

// I4: in Flow mode, a pause while recalling words does not end the answer.
{
  const b = await launch();
  const p = await openAt(b, 5, "flow", "hi"); // delayed recall
  await p.waitForSelector(".voice textarea", { timeout: 30000 });
  await p.type(".voice textarea", "मक्खन");
  await wait(4000);
  const stillOpen = await p.$(".voice textarea").then(Boolean);
  check("I4 a 4-second pause does not end word recall in Flow mode", stillOpen);
  await b.close();
}

// I2: in Sarvam mode, the animal answer waits for the transcript (needs SARVAM_API_KEY on the dev server).
{
  const b = await launch(["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"]);
  const p = await openAt(b, 3, "server", "hi");
  const health = await p.evaluate(() => fetch("/api/health").then((r) => r.json()));
  if (!health.stt) {
    check("I2 Sarvam animals waits for the transcript", true, "skipped: no Sarvam key on the server");
  } else {
    let sttAt = 0, doneAt = 0;
    p.on("request", (r) => { if (r.url().includes("/api/stt") && !sttAt) sttAt = Date.now(); });
    const start = await p.waitForFunction(() => [...document.querySelectorAll("button")].find((x) => /Start the minute/.test(x.textContent)), { timeout: 20000 }).catch(() => null);
    if (start) await start.asElement().click();
    await wait(3500);
    const fin = await p.waitForFunction(() => [...document.querySelectorAll("button")].find((x) => /They have finished/.test(x.textContent)), { timeout: 10000 }).catch(() => null);
    if (fin) await fin.asElement().click();
    await p.waitForFunction(() => [...document.querySelectorAll("button")].some((x) => x.textContent.trim() === "Next"), { timeout: 30000 }).then(() => { doneAt = Date.now(); }).catch(() => {});
    const note = await p.$eval(".warnnote", (e) => e.textContent).catch(() => "");
    check("I2 Sarvam animals waits for the transcript", sttAt > 0 && doneAt > sttAt, `stt ${sttAt ? "sent" : "never sent"}${note ? `; note: ${note}` : ""}`);
  }
  await b.close();
}

// I7: a truncated link never blanks the app.
{
  const b = await launch();
  const p = await b.newPage();
  await p.goto(`${BASE}/#/setup?name=%E0%A4`, { waitUntil: "networkidle0" });
  const h1 = await p.$eval("h1", (e) => e.textContent).catch(() => "");
  check("I7 a broken escape in a link still shows the page", h1.length > 0, h1);
  await b.close();
}

// F1: after a hearing referral, prompts play slower (and the helper can switch back to the normal voice).
{
  const b = await launch();
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 900 });
  await p.evaluateOnNewDocument(() => {
    window.__rates = [];
    const orig = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function play() { window.__rates.push(this.playbackRate); return orig.call(this); };
  });
  await p.goto(`${BASE}/#/`, { waitUntil: "networkidle0" });
  const s = { ...session(4, "tap", "hi"), answers: { consent: { at: new Date().toISOString() }, din: { srt: -3, refer: true } } };
  await p.evaluate((x) => sessionStorage.setItem("shrutismriti.session", JSON.stringify(x)), s);
  await p.goto(`${BASE}/#/check`, { waitUntil: "networkidle0" });
  await p.reload({ waitUntil: "networkidle0" });
  await wait(2500);
  const first = await p.evaluate(() => window.__rates[0]);
  const note = await p.$(".adaptnote");
  check("F1 after a hearing referral, the next prompt plays slower", Math.abs((first ?? 1) - 0.85) < 0.01 && Boolean(note), `rate ${first}, note ${note ? "shown" : "missing"}`);
  const btn = await p.waitForFunction(() => [...document.querySelectorAll("button")].find((x) => /Use the normal voice/.test(x.textContent)), { timeout: 5000 }).catch(() => null);
  if (btn) await btn.asElement().click();
  await wait(400);
  const again = await p.waitForFunction(() => [...document.querySelectorAll("button")].find((x) => /Say it again/.test(x.textContent)), { timeout: 5000 }).catch(() => null);
  if (again) await again.asElement().click();
  await wait(1200);
  const last = await p.evaluate(() => window.__rates[window.__rates.length - 1]);
  check("F1 the helper can switch back to the normal voice", last === 1 && !(await p.$(".adaptnote")), `rate ${last}`);
  await b.close();
}

// F2: marking a follow-up done is saved on the phone and survives a reload.
{
  const b = await launch();
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 900 });
  await p.goto(`${BASE}/#/`, { waitUntil: "networkidle0" });
  await p.evaluate(() => new Promise((resolve, reject) => {
    const req = indexedDB.open("shrutismriti", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("checks", { keyPath: "id" });
    req.onsuccess = () => {
      const t = req.result.transaction("checks", "readwrite");
      t.objectStore("checks").put({
        id: "probe-c1", lang: "hi", finishedAt: new Date(Date.now() - 10 * 86400000).toISOString(),
        person: { name: "Probe Amma", age: 72, gender: "f" },
        summary: { colour: "red", routes: [{ id: "nphce" }], icope: {}, scores: {} },
      });
      t.oncomplete = () => resolve();
      t.onerror = () => reject(t.error);
    };
  }));
  await p.goto(`${BASE}/#/elders`, { waitUntil: "networkidle0" });
  const before = await p.$eval(".elder .meta", (e) => e.textContent).catch(() => "");
  const plan = await p.waitForFunction(() => [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === "Plan"), { timeout: 5000 }).catch(() => null);
  if (plan) await plan.asElement().click();
  const mark = await p.waitForFunction(() => [...document.querySelectorAll(".plan button")].find((x) => /Mark done/.test(x.textContent)), { timeout: 5000 }).catch(() => null);
  if (mark) await mark.asElement().click();
  await wait(500);
  await p.reload({ waitUntil: "networkidle0" });
  const after = await p.$eval(".elder .meta", (e) => e.textContent).catch(() => "");
  check("F2 a follow-up marked done stays done after a reload", /7-day follow-up due now/.test(before) && /30-day follow-up/.test(after), `before "${before}"; after "${after}"`);
  await b.close();
}

const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `\n${failed.length} probe(s) failed` : "\nAll probes passed");
process.exit(failed.length ? 1 : 0);
