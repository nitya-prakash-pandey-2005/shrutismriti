// Turning what people say (as typed by Wispr Flow, or recognised by the browser) into digits and words.
// Works across Indian scripts, romanised speech and English, because elders mix them freely.

// Zero code point of each script's digits: Devanagari, Bengali, Gurmukhi, Gujarati, Odia, Tamil,
// Telugu, Kannada, Malayalam, Ol Chiki, Meetei Mayek, Arabic-Indic, Extended Arabic-Indic.
const DIGIT_ZEROS = [0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66, 0x1c50, 0xabf0, 0x0660, 0x06f0];

/** Replace digits written in any Indian script with ASCII digits. */
export function asciiDigits(s) {
  let out = "";
  for (const ch of String(s ?? "")) {
    const cp = ch.codePointAt(0);
    const zero = DIGIT_ZEROS.find((z) => cp >= z && cp <= z + 9);
    out += zero === undefined ? ch : String(cp - zero);
  }
  return out;
}

// Always understood, whatever the chosen language: English digit words and Hindi.
// English mishearings (to, for, ate...) live in the English pack only, so Hinglish fillers are not read as digits.
const EN_DIGITS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
const HI_DIGITS = { "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "छह": 6, "छः": 6, "छे": 6, "सात": 7, "आठ": 8, "नौ": 9, ek: 1, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhah: 6, chhe: 6, saat: 7, aath: 8, nau: 9 };

/** Split speech into lowercase tokens, dropping punctuation and joiners. */
export function tokens(text) {
  return asciiDigits(String(text ?? ""))
    .normalize("NFC")
    .toLowerCase()
    .replace(/[‌‍]/g, "")
    .replace(/[\p{P}\p{S}]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Digits 1–9 in the order they were spoken.
 * digitWords: the chosen language's words for 1–9 (any script, romanised forms welcome).
 */
export function parseDigits(text, digitWords = {}) {
  const words = { ...EN_DIGITS, ...HI_DIGITS, ...lowerKeys(digitWords) };
  const out = [];
  for (const t of tokens(text)) {
    if (/\d/.test(t)) {
      for (const ch of t) if (ch >= "1" && ch <= "9") out.push(Number(ch));
    } else if (words[t] !== undefined) {
      out.push(words[t]);
    }
  }
  return out;
}

const lowerKeys = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.normalize("NFC").toLowerCase(), v]));

function levenshtein(a, b) {
  const x = [...a], y = [...b];
  let prev = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[y.length];
}

/**
 * True when a spoken token is the form, the form with a short ending (plural or case, up to 3 letters, forms of 4+),
 * or one small edit away from a form of 5+ letters that starts the same way. Short look-alikes never match.
 */
export function sameWord(token, form) {
  const f = form.normalize("NFC").toLowerCase();
  if (token === f) return true;
  const fl = [...f].length;
  const tl = [...token].length;
  if (fl >= 4 && token.startsWith(f) && tl - fl <= 3) return true;
  return fl >= 5 && tl >= 4 && [...token][0] === [...f][0] && levenshtein(token, f) <= 1;
}

// "I don't know" in several languages: an answer, but neither yes nor no.
const DONT_KNOW = [
  "pata nahi", "pata nahin", "पता नहीं", "maloom nahi", "मालूम नहीं", "don't know", "dont know", "not sure",
  "ಗೊತ್ತಿಲ್ಲ", "gottilla", "தெரியாது", "theriyadhu", "తెలియదు", "teliyadu", "জানি না", "jani na",
  "माहीत नाही", "mahit nahi", "അറിയില്ല", "ariyilla", "ખબર નથી", "khabar nathi", "ਪਤਾ ਨਹੀਂ", "ଜାଣିନି", "معلوم نہیں",
];

/** 'yes', 'no' or null. Exact word match only (short words are too risky to guess). Both together is unclear: null. */
export function yesNo(text, yesWords, noWords) {
  const joined = tokens(text).join(" ");
  if (!joined) return null;
  if (DONT_KNOW.some((p) => ` ${joined} `.includes(` ${tokens(p).join(" ")} `))) return null;
  const has = (list) => list.some((w) => ` ${joined} `.includes(` ${tokens(w).join(" ")} `));
  const no = has(noWords);
  const yes = has(yesWords);
  if (no && yes) return null;
  if (no) return "no";
  if (yes) return "yes";
  return null;
}

/**
 * Which list items were said. list: [{ id, forms: [...] }]. Each id counts once.
 * Checks single words and adjacent word pairs, so two-word forms also match.
 */
export function matchWords(text, list) {
  const t = tokens(text);
  const candidates = [...t, ...t.slice(1).map((w, i) => `${t[i]} ${w}`)];
  const found = new Set();
  for (const item of list) {
    if (found.has(item.id)) continue;
    if (candidates.some((c) => item.forms.some((f) => sameWord(c, f)))) found.add(item.id);
  }
  return found;
}
