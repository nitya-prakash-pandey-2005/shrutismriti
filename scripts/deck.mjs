// Prints docs/deck/deck.html to docs/deck/ShrutiSmriti-deck.pdf with local Chrome (real text, 16:9 pages).
import puppeteer from "puppeteer-core";
import path from "node:path";
import fs from "node:fs";

const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const src = path.resolve("docs/deck/deck.html");
const out = path.resolve("docs/deck/ShrutiSmriti-deck.pdf");
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
await page.goto(`file:///${src.replace(/\\/g, "/")}`, { waitUntil: "networkidle0" });
const over = await page.$$eval("section", (ss) => ss.map((s, i) => ({ slide: i + 1, height: s.scrollHeight })).filter((x) => x.height > 721));
if (over.length) console.log("Slides with text running past the page:", JSON.stringify(over));
if (process.argv.includes("--shots")) {
  const secs = await page.$$("section");
  for (let i = 0; i < secs.length; i++) await secs[i].screenshot({ path: path.resolve(`docs/deck/slide-${String(i + 1).padStart(2, "0")}.png`) });
}
await page.pdf({ path: out, width: "1280px", height: "720px", printBackground: true, pageRanges: "" });
await browser.close();
const kb = Math.round(fs.statSync(out).size / 1024);
console.log(`Wrote ${out} (${kb} KB)`);
