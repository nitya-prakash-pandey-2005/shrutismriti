// Language helpers: the elder's language pack, English for the helper's gloss, and speech settings.
import { loadContent, langOf } from "../content/index.js";

const EN = loadContent("en");
const cache = new Map();

export function pack(code) {
  if (!cache.has(code)) cache.set(code, loadContent(code));
  return cache.get(code);
}

export const english = EN;

/** BCP-47 tag for speech in this language (browser voices and recognition). */
export function bcp(code) {
  const l = langOf(code);
  return l.speech?.webSpeech || l.speech?.sarvam || `${code}-IN`;
}

export const dirOf = (code) => langOf(code).dir || "ltr";

/** Every question in the order the check asks it, with a stable key used for pre-rendered voice. */
export function questionList(p) {
  return [
    ...p.icope.nutrition.map((q, i) => ({ key: `nut_${i}`, q, en: EN.icope.nutrition[i], field: i === 0 ? "weightLoss" : "appetiteLoss", group: "icope" })),
    ...p.icope.vision.map((q, i) => ({ key: `vis_${i}`, q, en: EN.icope.vision[i], field: i === 0 ? "visionTrouble" : "eyeProblem", group: "icope" })),
    { key: "hear_self", q: p.icope.hearing, en: EN.icope.hearing, field: "hearingSelf", group: "icope" },
    ...p.phq2.map((q, i) => ({ key: `phq_${i}`, q, en: EN.phq2[i], index: i, group: "phq2" })),
    ...p.gds5.map((g, i) => ({ key: `gds_${i}`, q: g.q, en: EN.gds5[i].q, index: i, group: "gds5" })),
  ];
}
