// Listening without Wispr Flow: Chrome's built-in recogniser, or recording sent to /api/stt (Sarvam).
// Wispr Flow needs no code here: it types into ShrutiSmriti's focused answer box (see ui/VoiceBox.jsx).

const Rec = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
export const hasWebSpeech = () => Boolean(Rec);

/**
 * Continuous listening for up to `ms`, restarting the recogniser when Chrome stops it early.
 * onText(text) gets the running transcript (finals plus current interim). Returns { stop, done }.
 */
export function listenFor({ lang, ms = 60000, onText, onError, stopOnFinal = false }) {
  if (!Rec) throw new Error("no-web-speech");
  let finals = "";
  let interim = "";
  let stopped = false;
  let rec = null;
  let resolveDone;
  const done = new Promise((r) => (resolveDone = r));
  const emit = () => onText?.(`${finals} ${interim}`.trim());

  const finish = () => {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    try { rec?.stop(); } catch { /* already stopped */ }
    resolveDone(`${finals} ${interim}`.trim());
  };

  const start = () => {
    rec = new Rec();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finals = `${finals} ${t}`.trim();
        else interim += t;
      }
      emit();
      if (stopOnFinal && finals) finish();
    };
    rec.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      onError?.(e.error);
      if (e.error === "not-allowed" || e.error === "language-not-supported" || e.error === "service-not-allowed") finish();
    };
    rec.onend = () => { if (!stopped) { try { start(); } catch { finish(); } } };
    rec.start();
  };

  const timer = setTimeout(finish, ms);
  try { start(); } catch (e) { onError?.(e.message); finish(); }
  return { stop: finish, done };
}

/** Record from the microphone and transcribe on the server (Sarvam). Resolves to the transcript. */
export async function recordAndTranscribe({ lang, ms = 8000, onLevel }) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => window.MediaRecorder?.isTypeSupported?.(m)) || "";
  const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopMeter = meter(stream, onLevel);
  recorder.start();
  await new Promise((r) => setTimeout(r, ms));
  await new Promise((r) => { recorder.onstop = r; recorder.stop(); });
  stream.getTracks().forEach((t) => t.stop());
  stopMeter();
  const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
  const res = await fetch(`/api/stt?lang=${encodeURIComponent(lang)}`, { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `speech service ${res.status}`);
  return data.transcript || "";
}

/** Live microphone level (0..1) for the listening ring. Returns a stop function. */
export function meter(stream, onLevel) {
  if (!onLevel) return () => {};
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const an = ac.createAnalyser();
  an.fftSize = 512;
  ac.createMediaStreamSource(stream).connect(an);
  const data = new Uint8Array(an.fftSize);
  let raf = 0;
  const tick = () => {
    an.getByteTimeDomainData(data);
    let s = 0;
    for (const v of data) s += ((v - 128) / 128) ** 2;
    onLevel(Math.min(1, Math.sqrt(s / data.length) * 4));
    raf = requestAnimationFrame(tick);
  };
  tick();
  return () => { cancelAnimationFrame(raf); onLevel(0); ac.close().catch(() => {}); };
}

/** Open the mic just to drive the level ring while another engine (Flow or Web Speech) listens. */
export async function levelOnly(onLevel) {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const stop = meter(stream, onLevel);
    return () => { stop(); stream.getTracks().forEach((t) => t.stop()); };
  } catch {
    return () => {};
  }
}
