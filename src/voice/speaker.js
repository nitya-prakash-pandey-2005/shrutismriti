// Speaking to the elder. Prefers the pre-rendered human-quality voice (public/voice/<code>/<key>.mp3,
// listed in public/voice/manifest.json), then the device's own voice, then silence (text stays on screen).

let manifestPromise = null;
let current = null;

function manifest() {
  manifestPromise ??= fetch("/voice/manifest.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return manifestPromise;
}

export function stopSpeaking() {
  if (current) { current.pause(); current = null; }
  if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
}

function deviceVoice(bcp) {
  const voices = window.speechSynthesis?.getVoices?.() || [];
  const want = bcp.toLowerCase();
  return voices.find((v) => v.lang.toLowerCase() === want) || voices.find((v) => v.lang.toLowerCase().startsWith(want.split("-")[0])) || null;
}

/** Which voice will speak this language: 'recorded', 'device' or 'none'. */
export async function voiceFor(code, bcp) {
  const m = await manifest();
  if (m[code]?.length) return "recorded";
  return deviceVoice(bcp) ? "device" : "none";
}

/**
 * Say a prompt. key: a prompt key or word id with a pre-rendered file; text: what to say otherwise.
 * Resolves when finished (or at once if no voice exists).
 */
export async function say({ code, key, text, bcp = `${code}-IN`, rate = 1 }) {
  stopSpeaking();
  const m = await manifest();
  if (key && m[code]?.includes(key)) {
    await new Promise((resolve) => {
      current = new Audio(`/voice/${code}/${key}.mp3`);
      current.playbackRate = rate;
      current.onended = resolve;
      current.onerror = resolve;
      current.play().catch(resolve);
    });
    return "recorded";
  }
  const synth = window.speechSynthesis;
  const voice = synth && deviceVoice(bcp);
  if (!voice || !text) return "none";
  await new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.92 * rate;
    u.onend = resolve;
    u.onerror = resolve;
    synth.speak(u);
    setTimeout(resolve, 1500 + text.length * 120); // never hang if the engine stalls
  });
  return "device";
}
