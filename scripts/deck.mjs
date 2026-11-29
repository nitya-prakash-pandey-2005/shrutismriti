// Prints docs/deck/deck.html to docs/deck/ShrutiSmriti-deck.pdf with local Chrome (real text, 16:9 pages).
// First inlines every <i data-i="IconName"></i> as a lucide SVG, so the PDF needs no icon font.
// Usage: node scripts/deck.mjs [--shots]   (--shots also writes docs/deck/slide-NN.png for review)
import puppeteer from "puppeteer-core";
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const icons = require("lucide-react");

const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const src = path.resolve("docs/deck/deck.html");
const build = path.resolve("docs/deck/deck.build.html");
const out = path.resolve("docs/deck/ShrutiSmriti-deck.pdf");

// CSS masks and gradient text look right on screen but print as solid blocks in the PDF.
const raw = fs.readFileSync(src, "utf8");
const unsafe = ["mask-composite", "mask-image", "background-clip: text", "-webkit-mask"].filter((x) => raw.includes(x));
if (unsafe.length) { console.error(`Print-unsafe CSS in deck.html (renders as solid colour in the PDF): ${unsafe.join(", ")}`); process.exit(1); }

const missing = new Set();
const html = fs.readFileSync(src, "utf8").replace(/<i data-i="(\w+)"(?: class="([^"]*)")?><\/i>/g, (_, name, cls) => {
  const Icon = icons[name];
  if (!Icon) { missing.add(name); return ""; }
  return renderToStaticMarkup(createElement(Icon, { size: 24, strokeWidth: 2, className: `lc${cls ? ` ${cls}` : ""}`, "aria-hidden": "true" }));
});
if (missing.size) { console.error(`Unknown icons: ${[...missing].join(", ")}`); process.exit(1); }
fs.writeFileSync(build, html);

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--allow-file-access-from-files"] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
await page.goto(`file:///${build.replace(/\\/g, "/")}`, { waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);
const over = await page.$$eval("section", (ss) => ss.map((s, i) => {
  const box = s.getBoundingClientRect();
  const past = [...s.querySelectorAll("*")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.bottom > box.bottom - 30 || r.right > box.right - 20); })
    .filter((e) => !e.closest(".foot") && !e.matches(".logo-sm"));
  return { slide: i + 1, scroll: s.scrollHeight, past: past.slice(0, 3).map((e) => `${e.tagName.toLowerCase()}.${e.className?.baseVal ?? e.className}`) };
}).filter((x) => x.scroll > 721 || x.past.length));
if (over.length) console.log("Slides with content too close to the edge:", JSON.stringify(over, null, 1));
if (process.argv.includes("--shots")) {
  const secs = await page.$$("section");
  for (let i = 0; i < secs.length; i++) await secs[i].screenshot({ path: path.resolve(`docs/deck/slide-${String(i + 1).padStart(2, "0")}.png`) });
}
await page.pdf({ path: out, width: "1280px", height: "720px", printBackground: true });
await browser.close();
const kb = Math.round(fs.statSync(out).size / 1024);
console.log(`Wrote ${out} (${kb} KB, ${(await import("node:fs")).readFileSync(build, "utf8").match(/<section/g).length} slides)`);
