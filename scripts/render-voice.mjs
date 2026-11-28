// Pre-renders ShrutiSmriti's voice once, at build time, with Sarvam Bulbul text-to-speech.
// The files are committed, so the running app needs no key and pays nothing.
//
//   npm run voice -- --dry                         count characters and estimate cost, call nothing
//   npm run voice                                  digits + words for all Bulbul languages, full prompts for hi kn ta en
//   npm run voice -- --full hi,kn --langs hi,kn    choose languages
//
// Existing files are skipped, so running it again never spends credit twice.
import fs from "node:fs";
import path from "node:path";
import { loadContent, LANGS } from "../src/content/index.js";

const KEY = process.env.SARVAM_API_KEY;
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1].split(",") : fallback;
};
const DRY = args.includes("--dry");
const BULBUL = ["hi", "bn", "ta", "te", "gu", "kn", "ml", "mr", "pa", "od", "en"];
const langs = arg("langs", BULBUL).filter((c) => BULBUL.includes(c));
const full = arg("full", ["hi", "kn", "ta", "en"]);
const OUT = path.resolve("public/voice");
const PRICE_PER_1K = 3; // rupees per 1,000 characters (upper estimate for Bulbul v3)

/** Native-script word for each digit 1–9 (the first non-ASCII entry, else the first entry). */
function digitWords(pack) {
  const out = {};
  for (let n = 1; n <= 9; n++) {
    const entries = Object.entries(pack.digits).filter(([, v]) => v === n).map(([k]) => k);
    out[n] = entries.find((k) => /[^\x00-\x7f]/.test(k)) ?? entries[0];
  }
  return out;
}

function itemsFor(code) {
  const p = loadContent(code);
  const items = [];
  const d = digitWords(p);
  for (let n = 1; n <= 9; n++) items.push({ key: `d${n}`, text: d[n], pace: 1 });
  for (const w of [...p.wordList, ...p.altWordList]) items.push({ key: `w_${w.id}`, text: w.forms[0], pace: 0.9 });
  if (full.includes(code)) {
    for (const [k, t] of Object.entries(p.prompts)) items.push({ key: k, text: t, pace: 0.9 });
    p.gds5.forEach((g, i) => items.push({ key: `gds_${i}`, text: g.q, pace: 0.9 }));
    p.phq2.forEach((q, i) => items.push({ key: `phq_${i}`, text: q, pace: 0.9 }));
    p.icope.nutrition.forEach((q, i) => items.push({ key: `nut_${i}`, text: q, pace: 0.9 }));
    p.icope.vision.forEach((q, i) => items.push({ key: `vis_${i}`, text: q, pace: 0.9 }));
    items.push({ key: "hear_self", text: p.icope.hearing, pace: 0.9 });
    p.csid.forEach((q, i) => items.push({ key: `csid_${i}`, text: q, pace: 0.9 }));
  }
  return items;
}

async function tts(text, langCode, pace) {
  const base = { text, model: "bulbul:v3", pace, output_audio_codec: "mp3", ...(process.env.SARVAM_SPEAKER ? { speaker: process.env.SARVAM_SPEAKER } : {}) };
  // The API has used both names for the language field; try the current one first.
  for (const field of ["target_language_code", "language_code"]) {
    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "api-subscription-key": KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ ...base, [field]: langCode }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.audios?.length) return Buffer.from(data.audios.join(""), "base64");
    const msg = data?.error?.message || JSON.stringify(data).slice(0, 200);
    if (res.status === 402) throw new Error("Sarvam credits used up (402)");
    if (res.status === 401 || res.status === 403) throw new Error(`Sarvam key rejected (${res.status})`);
    if (!/language|field|required|missing/i.test(msg)) throw new Error(`Sarvam ${res.status}: ${msg}`);
  }
  throw new Error("Sarvam rejected both language field names");
}

const manifestPath = path.join(OUT, "manifest.json");
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : {};
const plan = langs.map((code) => ({ code, items: itemsFor(code).filter((it) => !fs.existsSync(path.join(OUT, code, `${it.key}.mp3`))) }));
const chars = plan.reduce((s, l) => s + l.items.reduce((a, it) => a + it.text.length, 0), 0);
console.log(`To render: ${plan.reduce((s, l) => s + l.items.length, 0)} clips, ${chars} characters, about Rs ${((chars / 1000) * PRICE_PER_1K).toFixed(0)} at most.`);
for (const l of plan) console.log(`  ${l.code}: ${l.items.length} clips`);
if (DRY) process.exit(0);
if (!KEY) { console.log("SARVAM_API_KEY: key not set. Nothing rendered."); process.exit(0); }

for (const { code, items } of plan) {
  const dir = path.join(OUT, code);
  fs.mkdirSync(dir, { recursive: true });
  const langCode = LANGS.find((l) => l.code === code)?.speech?.sarvam ?? `${code}-IN`;
  for (const it of items) {
    try {
      const mp3 = await tts(it.text, langCode, it.pace);
      fs.writeFileSync(path.join(dir, `${it.key}.mp3`), mp3);
      process.stdout.write(".");
    } catch (e) {
      console.log(`\n${code}/${it.key}: ${e.message}`);
      if (/credits|rejected/.test(e.message)) process.exit(1);
    }
    await new Promise((r) => setTimeout(r, 1100)); // 60 requests per minute
  }
  manifest[code] = fs.readdirSync(dir).filter((f) => f.endsWith(".mp3")).map((f) => f.replace(/\.mp3$/, "")).sort();
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1));
  console.log(`\n${code}: ${manifest[code].length} clips ready`);
}
