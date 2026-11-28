// End-to-end run in your local Chrome: a full check (tap mode, demo-length hearing), then screenshots
// at 1440px and 390px to docs/screens/. Fails loudly on console errors or sideways scrolling.
// Usage: `npm run dev` in one terminal, then `npm run shots`.
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = process.env.BASE || "http://localhost:5175";
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = "docs/screens";
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--autoplay-policy=no-user-gesture-required", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"],
});
const errors = [];
const sizes = { desk: { width: 1440, height: 960 }, phone: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(size) {
  const page = await browser.newPage();
  await page.setViewport(sizes[size]);
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${size}: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`${size}: ${e.message}`));
  return page;
}
const go = async (page, hash) => { await page.goto(`${BASE}/#${hash}`, { waitUntil: "networkidle0" }); await page.evaluate(() => document.fonts.ready); };
const shot = (page, name, full = false) => page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
const hscroll = async (page, label) => { if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) errors.push(`${label}: sideways scroll`); };
async function clickText(page, sel, text, timeout = 20000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    for (const h of await page.$$(sel)) {
      const ok = await h.evaluate((e, t) => e.textContent.includes(t) && !e.disabled, text);
      if (ok) { await h.click(); return; }
    }
    await wait(150);
  }
  throw new Error(`No enabled ${sel} containing "${text}"`);
}
const stepName = (page) => page.$eval(".steps li.now span:last-child", (e) => e.textContent).catch(() => "");

// ---------------- full check on desktop ----------------
const p = await open("desk");
await go(p, "/");
await shot(p, "home-desk");
await hscroll(p, "home desk");
await go(p, "/setup?name=Ramamma&age=72&lang=kn&schooling=none&voice=tap&earphones=1&demo=1");
await shot(p, "setup-desk", true);
await clickText(p, "button", "Begin the check");
await p.waitForSelector(".prompt");
await shot(p, "consent-desk");
await clickText(p, ".yesno button", "ಹೌದು");

// hearing (demo length: 8 rounds). Tap 1 2 3 every round, so most rounds are wrong and it refers.
await clickText(p, "button", "Start the hearing check", 30000);
for (let r = 0; r < 8; r++) {
  await p.waitForSelector(".pad button:not([disabled])", { timeout: 20000 });
  if (r === 3) await shot(p, "hearing-desk");
  for (const d of [1, 2, 3]) { const b = await p.$$(".pad button"); await b[d - 1].click(); }
  await wait(400);
}
await p.waitForSelector(".panel h3", { timeout: 20000 });
await shot(p, "hearing-done-desk");
await clickText(p, "button", "Next");

// three word trials: tick five words each time
for (let t = 0; t < 3; t++) {
  await p.waitForSelector(".wordtick button", { timeout: 60000 });
  const ws = await p.$$(".wordtick button");
  for (const b of ws.slice(0, 5)) await b.click();
  if (t === 0) await shot(p, "words-desk");
  await clickText(p, ".voice .btn", "Done");
  await wait(300);
}
await clickText(p, "button", "Next", 30000);

// animals: the helper types what was said (mixed Kannada, Hindi and English)
await p.waitForSelector(".voice textarea", { timeout: 30000 });
await p.type(".voice textarea", "naayi dog kutta hasu aane huli gili haathi tota sher mouse naayi chai");
await wait(400);
await shot(p, "animals-desk");
await clickText(p, "button", "They have finished");
await clickText(p, "button", "Next", 15000);

// orientation: day and place
for (const said of ["Saturday", "Bengaluru"]) {
  await p.waitForSelector(".voice textarea", { timeout: 20000 });
  await p.type(".voice textarea", said);
  await clickText(p, ".voice .btn", "Done");
  await clickText(p, ".yesno button", "Right");
}

// delayed recall: tick two words
await p.waitForSelector(".wordtick button", { timeout: 20000 });
for (const b of (await p.$$(".wordtick button")).slice(0, 2)) await b.click();
await clickText(p, ".voice .btn", "Done");
await clickText(p, "button", "Next");

// twelve health questions: answer "No"
for (let q = 0; q < 12; q++) {
  await p.waitForSelector(".yesno button.no", { timeout: 20000 });
  if (q === 0) await shot(p, "question-desk");
  const before = await p.$eval(".prompt .say", (e) => e.textContent);
  await (await p.$(".yesno button.no")).click();
  if (q < 11) await p.waitForFunction((b) => document.querySelector(".prompt .say")?.textContent !== b, { timeout: 20000 }, before);
}

// chair rise
await clickText(p, "button", "Start", 20000);
await wait(1200);
await clickText(p, "button", "Done: fifth time seated");
await clickText(p, "button", "Next");

// family: six "No", then eligibility questions for the free hearing aid
await clickText(p, "button", "A family member is here", 20000);
for (let q = 0; q < 6; q++) {
  await p.waitForSelector(".yesno button.no", { timeout: 20000 });
  const before = await p.$eval(".prompt .say", (e) => e.textContent);
  await (await p.$(".yesno button.no")).click();
  if (q < 5) await p.waitForFunction((b) => document.querySelector(".prompt .say")?.textContent !== b, { timeout: 20000 }, before);
}
await clickText(p, ".yesno button", "Yes", 20000); // BPL or income up to Rs 15,000
await clickText(p, ".yesno button", "No", 20000); // no UDID card

await p.waitForSelector(".verdict", { timeout: 20000 });
await wait(500);
const verdict = await p.$eval(".verdict .label", (e) => e.textContent);
const routes = await p.$$eval(".route h3", (els) => els.map((e) => e.textContent));
console.log(`result: ${verdict}; routes: ${routes.join(" | ")}`);
if (!routes.some((r) => /Vayoshri/.test(r))) errors.push("expected the free hearing aid route (Rashtriya Vayoshri Yojana)");
await shot(p, "result-desk", true);
await hscroll(p, "result desk");
const resultHash = await p.evaluate(() => window.location.hash);
await clickText(p, "button", "Doctor's note");
await p.waitForSelector(".note");
await shot(p, "note-desk", true);
await go(p, "/elders");
await clickText(p, "button", "Plan");
await p.waitForSelector(".plan");
await shot(p, "elders-desk");
await go(p, "/family");
await p.type("#fn", "Ramamma");
await p.type("#fa", "72");
await shot(p, "family-desk");
await go(p, "/r/1garbage");
await p.waitForSelector("h2", { timeout: 10000 });
const broken = await p.$eval("h2", (e) => e.textContent);
if (!/incomplete/.test(broken)) errors.push("broken family link did not show the 'incomplete' message");
await go(p, "/selfcheck");
await shot(p, "selfcheck-desk");
// the daylight theme, for outdoor use
await p.evaluate(() => localStorage.setItem("shrutismriti.theme", "day"));
await go(p, "/");
await p.reload({ waitUntil: "networkidle0" });
await wait(400);
await shot(p, "home-day-desk");
await go(p, resultHash.slice(1));
await p.waitForSelector(".verdict");
await wait(400);
await shot(p, "result-day-desk");
await hscroll(p, "result day desk");
await p.evaluate(() => localStorage.setItem("shrutismriti.theme", "night"));

// ---------------- phone sizes ----------------
const m = await open("phone");
for (const [hash, name] of [["/", "home"], ["/setup?name=Ramamma&age=72&lang=kn&voice=flow&earphones=1", "setup"], [resultHash.slice(1), "result"], ["/elders", "elders"], ["/family", "family"]]) {
  await go(m, hash);
  await wait(300);
  await shot(m, `${name}-phone`);
  await hscroll(m, `${name} phone`);
}
// a check step on the phone (flow mode)
await go(m, "/setup?name=Test&age=70&lang=hi&voice=flow&earphones=1&demo=1");
await clickText(m, "button", "Begin the check");
await m.waitForSelector(".voice textarea");
await shot(m, "consent-phone");
await hscroll(m, "consent phone");

await browser.close();
console.log(errors.length ? `\nProblems:\n${errors.join("\n")}` : "\nAll flows passed: no console errors, no sideways scroll.");
process.exit(errors.length ? 1 : 0);
