// Languages and test content. All 22 scheduled languages of India plus English are listed.
// Twelve have their own pack; the rest borrow the closest pack and say so (translatedFrom).
import { ANIMALS } from "./animals.js";
import hi from "./packs/hi.js";
import en from "./packs/en.js";
import kn from "./packs/kn.js";
import ta from "./packs/ta.js";
import te from "./packs/te.js";
import bn from "./packs/bn.js";
import mr from "./packs/mr.js";
import ml from "./packs/ml.js";
import gu from "./packs/gu.js";
import pa from "./packs/pa.js";
import od from "./packs/od.js";
import ur from "./packs/ur.js";

const PACKS = { hi, en, kn, ta, te, bn, mr, ml, gu, pa, od, ur };
export const FULL_PACKS = Object.keys(PACKS);

// 10/66 Dementia Research Group word list (CERAD adapted for India) and its fixed trial orders.
export const WORD_IDS = ["butter", "arm", "shore", "letter", "queen", "ticket", "grass", "stone", "book", "stick"];
export const TRIAL_ORDERS = [
  ["butter", "arm", "shore", "letter", "queen", "stick", "ticket", "grass", "stone", "book"],
  ["ticket", "book", "butter", "shore", "stone", "arm", "queen", "letter", "stick", "grass"],
  ["queen", "grass", "arm", "book", "stick", "shore", "butter", "stone", "ticket", "letter"],
];
// Alternate list for the 6-month recheck (team-made, matched for everyday imageability; not validated).
export const ALT_IDS = ["bangle", "river", "mango", "door", "king", "bus", "rope", "flower", "pot", "rain"];
const ALT_ORDER = ["bangle", "river", "mango", "door", "king", "bus", "rope", "flower", "pot", "rain"];

// GDS-5 (Hoyl 1999): item 1 is a concern when answered "no", items 2–5 when answered "yes".
export const GDS_CONCERN_IF = ["no", "yes", "yes", "yes", "yes"];

export const REQUIRED_PROMPTS = [
  "consent", "hearingIntro", "hearingNext", "wordsIntro", "wordsAgain", "wordsRecall", "animalsIntro",
  "animalsKeepGoing", "orientationDay", "orientationPlace", "delayedIntro", "icopeIntro", "chairIntro",
  "familyIntro", "thanks", "resultGreen", "resultAmber", "resultRed", "hearingCare", "yesNoHint",
];

// speech: which engines can listen in this language. webSpeech = Chrome's built-in recogniser (confirmed codes only);
// sarvam = Saaras speech-to-text code; tts = a Bulbul voice exists for pre-rendered prompts; flow = listed in Wispr Flow docs.
export const LANGS = [
  { code: "hi", name: "Hindi", native: "हिन्दी", review: "validated-source", speech: { webSpeech: "hi-IN", sarvam: "hi-IN", tts: true, flow: true } },
  { code: "en", name: "English", native: "English", review: "team-reviewed", speech: { webSpeech: "en-IN", sarvam: "en-IN", tts: true, flow: true } },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", review: "machine-draft", speech: { webSpeech: "kn-IN", sarvam: "kn-IN", tts: true, flow: true } },
  { code: "ta", name: "Tamil", native: "தமிழ்", review: "machine-draft", speech: { webSpeech: "ta-IN", sarvam: "ta-IN", tts: true, flow: true } },
  { code: "te", name: "Telugu", native: "తెలుగు", review: "machine-draft", speech: { webSpeech: "te-IN", sarvam: "te-IN", tts: true, flow: true } },
  { code: "bn", name: "Bengali", native: "বাংলা", review: "machine-draft", speech: { webSpeech: "bn-IN", sarvam: "bn-IN", tts: true, flow: true } },
  { code: "mr", name: "Marathi", native: "मराठी", review: "machine-draft", speech: { webSpeech: "mr-IN", sarvam: "mr-IN", tts: true } },
  { code: "ml", name: "Malayalam", native: "മലയാളം", review: "machine-draft", speech: { webSpeech: "ml-IN", sarvam: "ml-IN", tts: true } },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી", review: "machine-draft", speech: { webSpeech: "gu-IN", sarvam: "gu-IN", tts: true } },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", review: "machine-draft", speech: { sarvam: "pa-IN", tts: true } },
  { code: "od", name: "Odia", native: "ଓଡ଼ିଆ", review: "machine-draft", speech: { sarvam: "od-IN", tts: true } },
  { code: "ur", name: "Urdu", native: "اردو", review: "machine-draft", dir: "rtl", speech: { webSpeech: "ur-IN", sarvam: "ur-IN" } },
  { code: "as", name: "Assamese", native: "অসমীয়া", review: "fallback", fallback: "bn", speech: { sarvam: "as-IN" } },
  { code: "brx", name: "Bodo", native: "बड़ो", review: "fallback", fallback: "hi", speech: {} },
  { code: "doi", name: "Dogri", native: "डोगरी", review: "fallback", fallback: "hi", speech: {} },
  { code: "ks", name: "Kashmiri", native: "کٲشُر", review: "fallback", fallback: "ur", dir: "rtl", speech: {} },
  { code: "kok", name: "Konkani", native: "कोंकणी", review: "fallback", fallback: "mr", speech: {} },
  { code: "mai", name: "Maithili", native: "मैथिली", review: "fallback", fallback: "hi", speech: {} },
  { code: "mni", name: "Manipuri", native: "ꯃꯤꯇꯩꯂꯣꯟ", review: "fallback", fallback: "en", speech: {} },
  { code: "ne", name: "Nepali", native: "नेपाली", review: "fallback", fallback: "hi", speech: { sarvam: "ne-IN" } },
  { code: "sa", name: "Sanskrit", native: "संस्कृतम्", review: "fallback", fallback: "hi", speech: {} },
  { code: "sat", name: "Santali", native: "ᱥᱟᱱᱛᱟᱲᱤ", review: "fallback", fallback: "hi", speech: {} },
  { code: "sd", name: "Sindhi", native: "सिन्धी", review: "fallback", fallback: "hi", speech: {} },
];

export const langOf = (code) => LANGS.find((l) => l.code === code) ?? LANGS[1];

function build(code) {
  const t = PACKS[code];
  return {
    code,
    review: t.review,
    ui: t.ui,
    prompts: t.prompts,
    wordList: WORD_IDS.map((id) => ({ id, forms: t.words[id] })),
    trialOrders: TRIAL_ORDERS,
    altWordList: ALT_IDS.map((id) => ({ id, forms: t.altWords[id] })),
    altTrialOrders: [ALT_ORDER, ALT_ORDER, ALT_ORDER],
    digits: t.digits,
    yes: t.yes,
    no: t.no,
    gds5: t.gds5.map((q, i) => ({ q, concernIf: GDS_CONCERN_IF[i] })),
    phq2: t.phq2,
    icope: t.icope,
    csid: t.csid,
    animals: ANIMALS,
  };
}

/** Full content for a language. Unknown codes get English; listed languages without a pack borrow the closest one. */
export function loadContent(code) {
  if (PACKS[code]) return { ...build(code), ...langOf(code) };
  const lang = LANGS.find((l) => l.code === code);
  if (!lang) return { ...build("en"), ...langOf("en") };
  return { ...build(lang.fallback), ...lang, translatedFrom: lang.fallback };
}
