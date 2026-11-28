// Renders the README graphics in docs/readme/ from the HTML templates in docs/readme/src/.
// Needs `npm run dev` running (it captures one live phone screen first), then: node scripts/readme-assets.mjs
import puppeteer from "puppeteer-core";
import path from "node:path";

const BASE = process.env.BASE || "http://localhost:5175";
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const fileUrl = (p) => `file:///${path.resolve(p).replace(/\\/g, "/")}`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--autoplay-policy=no-user-gesture-required", "--allow-file-access-from-files"] });

// 1. a live phone screen: the animal-naming step in Kannada, chips merging across languages
{
  const p = await browser.newPage();
  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await p.goto(`${BASE}/#/`, { waitUntil: "networkidle0" });
  const s = { id: "readme", startedAt: new Date().toISOString(), person: { name: "Ramamma", age: 72, gender: "f", schooling: "none", earphones: true }, lang: "kn", mode: "asha", voice: "tap", wordList: "main", antiphasic: false, demo: true, step: 3, answers: {} };
  await p.evaluate((x) => sessionStorage.setItem("shrutismriti.session", JSON.stringify(x)), s);
  await p.goto(`${BASE}/#/check`, { waitUntil: "networkidle0" });
  await p.reload({ waitUntil: "networkidle0" });
  const start = await p.waitForFunction(() => [...document.querySelectorAll("button")].find((b) => /Start the minute/.test(b.textContent)), { timeout: 20000 });
  await start.asElement().click();
  await p.waitForSelector(".voice textarea");
  await p.type(".voice textarea", "naayi hasu aane huli kutta dog gili haathi navilu");
  await wait(900);
  await p.evaluate(() => window.scrollTo(0, 120));
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "docs/screens/animals-phone.png" });
  await p.close();
  console.log("captured docs/screens/animals-phone.png");
}

// 2. graphics from templates
const jobs = [
  { src: "banner.html", out: "banner-light.png", w: 1280, h: 340, scale: 2 },
  { src: "banner.html#dark", out: "banner-dark.png", w: 1280, h: 340, scale: 2 },
  { src: "social.html", out: "social-preview.png", w: 1280, h: 640, scale: 1 },
  { src: "hero.html", out: "hero.png", w: 1600, h: 860, scale: 1 },
  { src: "wireframes.html", out: "wireframes.png", w: 1600, h: 900, scale: 1.25, full: true },
  { src: "staircase.html", out: "staircase.png", w: 1200, h: 520, scale: 1.5, full: true },
];
for (const j of jobs) {
  const p = await browser.newPage();
  await p.setViewport({ width: j.w, height: j.h, deviceScaleFactor: j.scale });
  const [file, hash] = j.src.split("#");
  await p.goto(fileUrl(`docs/readme/src/${file}`) + (hash ? `#${hash}` : ""), { waitUntil: "networkidle0" });
  if (hash) await p.reload({ waitUntil: "networkidle0" });
  await p.evaluate(() => document.fonts.ready);
  await wait(200);
  await p.screenshot({ path: `docs/readme/${j.out}`, fullPage: Boolean(j.full) });
  await p.close();
  console.log(`rendered docs/readme/${j.out}`);
}
await browser.close();
