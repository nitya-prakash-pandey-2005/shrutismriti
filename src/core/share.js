// Family mode carries the result inside the link itself (after the #), so no server ever stores it.
// Format: "1" + base64url(deflate-raw(JSON)).

const enc = new TextEncoder();
const dec = new TextDecoder();

async function pipe(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

function toBase64Url(bytes) {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s) {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export async function encodeResult(obj) {
  const packed = await pipe(enc.encode(JSON.stringify(obj)), new CompressionStream("deflate-raw"));
  return "1" + toBase64Url(packed);
}

/** The result object, or null for any broken, truncated or foreign link. */
export async function decodeResult(s) {
  try {
    if (typeof s !== "string" || s[0] !== "1" || s.length < 4) return null;
    const bytes = await pipe(fromBase64Url(s.slice(1)), new DecompressionStream("deflate-raw"));
    const obj = JSON.parse(dec.decode(bytes));
    return obj && typeof obj === "object" ? obj : null;
  } catch {
    return null;
  }
}

const COLOURS = ["green", "amber", "red"];
const STATUSES = ["ok", "care", "not_done"];
const DOMAIN_IDS = ["cognition", "hearing", "mood", "mobility", "nutrition", "vision"];

/** Check and clean a decoded result before showing it. Unknown colour or a non-object gives null. */
export function validResult(o) {
  if (!o || typeof o !== "object" || !COLOURS.includes(o.colour)) return null;
  const str = (v, max = 80) => (typeof v === "string" ? v.slice(0, max) : "");
  const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  const strs = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 20) : []);
  const sc = o.scores && typeof o.scores === "object" ? o.scores : {};
  const icope = {};
  for (const k of DOMAIN_IDS) {
    const d = o.icope?.[k];
    if (d && STATUSES.includes(d.status)) icope[k] = { status: d.status, reasons: strs(d.reasons) };
  }
  return {
    v: 1,
    name: str(o.name),
    age: num(o.age),
    lang: typeof o.lang === "string" && /^[a-z]{2,3}$/.test(o.lang) ? o.lang : "en",
    at: typeof o.at === "string" && !Number.isNaN(Date.parse(o.at)) ? o.at : new Date(0).toISOString(),
    colour: o.colour,
    hearingRefer: o.hearingRefer === true,
    concerns: strs(o.concerns),
    routes: strs(o.routes),
    icope,
    scores: {
      srt: num(sc.srt), animals: num(sc.animals), delayed: num(sc.delayed),
      trials: Array.isArray(sc.trials) ? sc.trials.filter((n) => typeof n === "number").slice(0, 3) : [],
      gds5: num(sc.gds5),
    },
  };
}
