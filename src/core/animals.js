// Scoring 60 seconds of animal naming said in any mix of languages.
// The same animal in two languages ("kutta", "dog") is one animal, reported as `merged`, not as an error.
// Saying the very same word again is a repeat. Switches between animal groups are kept for research use.
import { tokens, sameWord } from "./parse.js";

// Common fillers in speech; they are neither animals nor intrusions.
const FILLERS = new Set([
  "and", "the", "also", "then", "like", "okay", "ok", "hmm", "hmmm", "umm", "uh", "oh", "ah", "so", "yes", "no",
  "aur", "phir", "bhi", "haan", "han", "ji", "hai", "matlab", "ek", "wo", "woh", "ye", "yeh", "kya", "aaur",
  "और", "फिर", "भी", "हाँ", "हां", "जी", "है", "एक", "वो", "ये", "क्या",
  "ಮತ್ತೆ", "ಮತ್ತು", "ಹೌದು", "ಆಮೇಲೆ", "அப்புறம்", "மற்றும்", "ஆமா", "ఇంకా", "మరియు", "అవును",
  "আর", "এবং", "হ্যাঁ", "आणि", "मग", "ਅਤੇ", "અને", "പിന്നെ", "ଆଉ", "ଏବଂ",
]);

// An exact name anywhere in the lexicon wins over a one-letter near match of another animal.
function findAnimal(candidate, lexicon) {
  const exact = lexicon.find((item) => item.forms.some((f) => f.normalize("NFC").toLowerCase() === candidate));
  if (exact) return exact;
  for (const item of lexicon) if (item.forms.some((f) => sameWord(candidate, f))) return item;
  return null;
}

/**
 * text: what was said in 60 seconds. lexicon: [{ id, cluster, forms }].
 * extra: optional { word: animalId } for words the lexicon lacks (from the optional helper).
 * Returns { unique, count, merged, repeats, intrusions, switches, firstSaid }.
 */
export function scoreAnimals(text, lexicon, extra = {}) {
  const t = tokens(text);
  const unique = [];
  const saidForms = new Map(); // id -> set of words used for it
  const firstSaid = {};
  const clusters = [];
  const intrusions = [];
  let merged = 0;
  let repeats = 0;

  const record = (id, cluster, word) => {
    if (!saidForms.has(id)) {
      saidForms.set(id, new Set([word]));
      firstSaid[id] = word;
      unique.push(id);
      clusters.push(cluster ?? "other");
    } else if (saidForms.get(id).has(word)) {
      repeats++;
    } else {
      saidForms.get(id).add(word);
      merged++;
    }
  };

  for (let i = 0; i < t.length; i++) {
    const pair = i + 1 < t.length ? `${t[i]} ${t[i + 1]}` : null;
    const pairHit = pair && findAnimal(pair, lexicon.filter((x) => x.forms.some((f) => f.includes(" "))));
    if (pairHit) { record(pairHit.id, pairHit.cluster, pair); i++; continue; }
    const word = t[i];
    const hit = findAnimal(word, lexicon);
    if (hit) { record(hit.id, hit.cluster, word); continue; }
    if (extra[word]) { record(extra[word], "other", word); continue; }
    if (!FILLERS.has(word) && [...word].length >= 3 && !/^\d+$/.test(word)) intrusions.push(word);
  }

  let switches = 0;
  for (let i = 1; i < clusters.length; i++) if (clusters[i] !== clusters[i - 1]) switches++;

  return { unique, count: unique.length, merged, repeats, intrusions, switches, firstSaid };
}
