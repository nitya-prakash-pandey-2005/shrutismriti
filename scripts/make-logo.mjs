// Builds the ShrutiSmriti mark: a rangoli of sound.
//   24 outer dots: the 24 rounds of the hearing check, sized like a spoken waveform.
//   10 inner dots: the ten words to remember.
//   The turmeric bindu at the centre: the person.
// Writes public/icon.svg (app tile), public/mark.svg (mark without tile) and PNG icons for install and sharing.
// Run: node scripts/make-logo.mjs
import fs from "node:fs";
import puppeteer from "puppeteer-core";

const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const env = (i, n) => {
  const t = (i / n) * Math.PI * 2;
  return 0.5 + 0.34 * Math.sin(3 * t + 0.6) + 0.16 * Math.sin(7 * t + 1.9);
};
const f = (v) => v.toFixed(2);

function dots() {
  let outer = "";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    outer += `<circle cx="${f(32 + 17.5 * Math.cos(a))}" cy="${f(32 + 17.5 * Math.sin(a))}" r="${f(0.85 + 2.45 * env(i, 24))}"/>`;
  }
  let inner = "";
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2 + Math.PI / 10;
    inner += `<circle cx="${f(32 + 9.6 * Math.cos(a))}" cy="${f(32 + 9.6 * Math.sin(a))}" r="1.35"/>`;
  }
  return { outer, inner };
}

const GRAD = `<linearGradient id="ss-g" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#9a7bff"/><stop offset=".52" stop-color="#5b8cff"/><stop offset="1" stop-color="#2fd5f0"/>
    </linearGradient>`;

function tile() {
  const { outer, inner } = dots();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="ShrutiSmriti">
  <defs>
    <linearGradient id="ss-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#171d4d"/><stop offset="1" stop-color="#090c20"/>
    </linearGradient>
    ${GRAD}
    <radialGradient id="ss-glow" cx="32" cy="32" r="14" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffb020" stop-opacity=".35"/><stop offset="1" stop-color="#ffb020" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="64" height="64" rx="16" fill="url(#ss-bg)"/>
  <rect x=".5" y=".5" width="63" height="63" rx="15.5" fill="none" stroke="#ffffff" stroke-opacity=".09"/>
  <circle cx="32" cy="32" r="14" fill="url(#ss-glow)"/>
  <g fill="url(#ss-g)">${outer}</g>
  <g fill="#ffffff" fill-opacity=".62">${inner}</g>
  <circle cx="32" cy="32" r="4.3" fill="#ffb020"/>
</svg>
`;
}

function mark() {
  const { outer, inner } = dots();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 10 44 44" role="img" aria-label="ShrutiSmriti">
  <defs>${GRAD}</defs>
  <g fill="url(#ss-g)">${outer}</g>
  <g fill="#9aa6e8" fill-opacity=".8">${inner}</g>
  <circle cx="32" cy="32" r="4.3" fill="#ffb020"/>
</svg>
`;
}

fs.writeFileSync("public/icon.svg", tile());
fs.writeFileSync("public/mark.svg", mark());
fs.mkdirSync("public/icons", { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const p = await browser.newPage();
const svg = tile();
for (const [name, size, pad] of [["icon-192.png", 192, 0], ["icon-512.png", 512, 0], ["apple-touch-icon.png", 180, 0], ["maskable-512.png", 512, 0.12]]) {
  await p.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
  const inset = Math.round(size * pad);
  const bg = pad ? "#090c20" : "transparent";
  await p.setContent(`<html><body style="margin:0;background:${bg}"><img src="data:image/svg+xml;utf8,${encodeURIComponent(svg)}" style="display:block;width:${size - inset * 2}px;margin:${inset}px"></body></html>`);
  await p.screenshot({ path: `public/icons/${name}`, omitBackground: !pad });
}
await browser.close();
console.log("wrote public/icon.svg, public/mark.svg, public/icons/*.png");
