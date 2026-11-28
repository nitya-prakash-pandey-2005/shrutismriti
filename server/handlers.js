// Framework-free API handlers, shared by the Vercel functions (api/*.js) and the Docker server (server/index.mjs).
// Each takes plain inputs and returns { status, json }. Every keyed feature works without its key: it says "key not set".
import { ANIMALS } from "../src/content/animals.js";

const env = (k) => process.env[k] || "";
const TIMEOUT = 12000;

export async function health() {
  return {
    status: 200,
    json: {
      ok: true,
      stt: Boolean(env("SARVAM_API_KEY")),
      llm: Boolean(env("GROQ_API_KEY")), // Gemini's free tier forbids health data, so it is never used here
      wispr: Boolean(env("WISPR_API_KEY")),
    },
  };
}

/** Sarvam accepts plain audio types only: "audio/webm;codecs=opus" must be sent as "audio/webm". */
export const cleanMime = (mime) => (String(mime || "").split(";")[0].trim().toLowerCase() || "audio/webm");

/** Speech-to-text through Sarvam (Saaras). body: audio bytes. */
export async function stt({ body, mime: rawMime = "audio/webm", lang = "unknown" }) {
  const mime = cleanMime(rawMime);
  const key = env("SARVAM_API_KEY");
  if (!key) return { status: 503, json: { error: "key not set" } };
  if (!body?.length) return { status: 400, json: { error: "No audio received" } };
  const form = new FormData();
  const ext = mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : mime.includes("wav") ? "wav" : "webm";
  form.append("file", new Blob([body], { type: mime }), `answer.${ext}`);
  form.append("model", env("SARVAM_STT_MODEL") || "saaras:v4");
  form.append("mode", "codemix");
  form.append("language_code", /^[a-z]{2,3}-IN$/.test(lang) ? lang : "unknown");
  try {
    const res = await fetch("https://api.sarvam.ai/speech-to-text", {
      method: "POST",
      headers: { "api-subscription-key": key },
      body: form,
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 402) return { status: 402, json: { error: "Sarvam credits used up" } };
    if (!res.ok) return { status: 502, json: { error: data?.error?.message || `Speech service failed (${res.status})` } };
    return { status: 200, json: { transcript: data.transcript || "", language_code: data.language_code || lang } };
  } catch (e) {
    return { status: 504, json: { error: e.name === "TimeoutError" ? "Speech service timed out" : "Speech service unreachable" } };
  }
}

const IDS = ANIMALS.map((a) => a.id);

/**
 * Optional helper: map a few unfamiliar single words (e.g. a dialect animal name) to a known animal id or null.
 * Only single words are ever sent: no names, no answers, no health data.
 */
export async function animalMap({ words, lang = "" }) {
  if (!Array.isArray(words) || words.length > 20 || words.some((w) => typeof w !== "string" || !w || w.length > 24 || !/^[\p{L}\p{M}]+$/u.test(w))) {
    return { status: 400, json: { error: "Send up to 20 single words of 24 characters or fewer" } };
  }
  const providers = [
    env("GROQ_API_KEY") && { url: "https://api.groq.com/openai/v1/chat/completions", key: env("GROQ_API_KEY"), model: "openai/gpt-oss-20b" },
  ].filter(Boolean);
  if (!providers.length) return { status: 200, json: { map: {} } };
  const prompt = `These words were said while naming animals in an Indian language (${lang || "unknown"}). For each word, give the matching id from this list, or null if it is not an animal or not on the list.\nIds: ${IDS.join(", ")}\nWords: ${JSON.stringify(words)}\nReply with JSON only: {"map": {"<word>": "<id or null>"}}`;
  for (const p of providers) {
    try {
      const res = await fetch(p.url, {
        method: "POST",
        headers: { Authorization: `Bearer ${p.key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: p.model, messages: [{ role: "user", content: prompt }], response_format: { type: "json_object" } }),
        signal: AbortSignal.timeout(TIMEOUT),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");
      const map = {};
      for (const w of words) {
        const id = parsed.map?.[w];
        if (typeof id === "string" && IDS.includes(id)) map[w] = id;
      }
      return { status: 200, json: { map } };
    } catch { /* try the next provider */ }
  }
  return { status: 200, json: { map: {} } };
}
