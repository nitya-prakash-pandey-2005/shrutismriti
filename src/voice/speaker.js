// Speaking to the elder. Prefers the pre-rendered human-quality voice (public/voice/<code>/<key>.mp3,
// listed in public/voice/manifest.json), then the device's own voice, then silence (text stays on screen).
//
// Every say() resolves exactly once: "recorded" or "device" when it finished, "stopped" when it was cut off,
// "none" when no voice exists. An utterance can carry an owner id, so a component that unmounts can stop
// only its own speech and never someone else's (for example the next word of the word list).

let manifestPromise = null;
let profile = { rate: 1, gain: 1 }; // set from voiceProfile(): slower and louder after a hearing referral
let ctx = null;
let generation = 0;
let current = null; // { id, stop }

function manifest() {
  manifestPromise ??= fetch("/voice/manifest.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return manifestPromise;
}

/** Stop speech. With an id, stop only if that owner is the one speaking (or about to speak). */
export function stopSpeaking(id) {
  if (id !== undefined && current && current.id !== id) return;
  if (id !== undefined && !current) return;
  generation++;
  const c = current;
  current = null;
  c?.stop?.();
}

/** Every later prompt uses this pace and loudness, until it is set again. The hearing test's digits never do. */
export function setVoiceProfile({ rate = 1, gain = 1 } = {}) {
  profile = { rate, gain };
}

/** Route a clip through a gain stage and a limiter, so "louder" never clips. Falls back to full volume. */
function boost(audio, gain) {
  audio.volume = 1;
  if (gain <= 1) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    // Never route a clip into a context that is not running yet: it would play silently.
    if (ctx.state !== "running") { ctx.resume().catch(() => {}); return; }
    const src = ctx.createMediaElementSource(audio);
    const g = ctx.createGain();
    g.gain.value = gain;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -6;
    limit.knee.value = 4;
    limit.ratio.value = 12;
    limit.attack.value = 0.003;
    limit.release.value = 0.2;
    src.connect(g).connect(limit).connect(ctx.destination);
  } catch { /* Web Audio unavailable: full volume only */ }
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

/** Say a prompt. key: a pre-rendered clip; text: what to say otherwise; id: the owner. */
export async function say({ code, key, text, bcp = `${code}-IN`, rate = 1, id = {} }) {
  stopSpeaking();
  const mine = ++generation;
  const slot = { id, stop: null };
  current = slot;
  const m = await manifest();
  if (mine !== generation) return "stopped";

  return new Promise((resolve) => {
    let settled = false;
    const end = (how) => {
      if (settled) return;
      settled = true;
      if (current === slot) current = null;
      resolve(how);
    };

    if (key && m[code]?.includes(key)) {
      const audio = new Audio(`/voice/${code}/${key}.mp3`);
      audio.playbackRate = rate * profile.rate;
      boost(audio, profile.gain);
      slot.stop = () => { audio.pause(); end("stopped"); };
      audio.onended = () => end("recorded");
      audio.onerror = () => end("recorded");
      audio.play().catch(() => end("stopped"));
      return;
    }

    const synth = window.speechSynthesis;
    const voice = synth && deviceVoice(bcp);
    if (!voice || !text) { end("none"); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.92 * rate * profile.rate;
    u.volume = 1;
    slot.stop = () => { synth.cancel(); end("stopped"); };
    u.onend = () => end("device");
    u.onerror = () => end("device");
    synth.speak(u);
    setTimeout(() => end("device"), 1500 + text.length * 120); // never hang if the engine stalls
  });
}
