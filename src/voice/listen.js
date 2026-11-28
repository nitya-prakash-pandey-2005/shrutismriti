// Listening without Wispr Flow: Chrome's built-in recogniser, or recording sent to /api/stt (Sarvam).
// Wispr Flow needs no code here: it types into ShrutiSmriti's focused answer box (see ui/VoiceBox.jsx).
//
// A listener never turns a failure into an answer: `done` resolves { text, error }. Only error === null
// means the person was actually listened to (an empty text then really is "no answer").

const Rec = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
export const hasWebSpeech = () => Boolean(Rec);

// Errors after which listening cannot work in this setting.
const FATAL = new Set(["not-allowed", "service-not-allowed", "language-not-supported", "audio-capture", "network"]);

/**
 * Continuous listening for up to `ms`, restarting the recogniser when Chrome stops it early.
 * onText(text) gets the running transcript (finals plus current interim). Returns { stop, done }.
 */
export function listenFor({ lang, ms = 60000, onText, stopOnFinal = false }) {
  if (!Rec) return { stop: () => {}, done: Promise.resolve({ text: "", error: "no-web-speech" }) };
  let finals = "";
  let interim = "";
  let stopped = false;
  let rec = null;
  let resolveDone;
  const done = new Promise((r) => (resolveDone = r));
  const text = () => `${finals} ${interim}`.trim();

  const finish = (error = null) => {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    try { rec?.abort?.(); } catch { /* already stopped */ }
    resolveDone({ text: text(), error });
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
      onText?.(text());
      if (stopOnFinal && finals) finish();
    };
    rec.onerror = (e) => { if (FATAL.has(e.error)) finish(e.error); };
    rec.onend = () => { if (!stopped) { try { start(); } catch (err) { finish(err.message || "start-failed"); } } };
    rec.start();
  };

  const timer = setTimeout(() => finish(), ms);
  try { start(); } catch (e) { finish(e.message || "start-failed"); }
  return { stop: () => finish(), done };
}

/**
 * Record from the microphone and transcribe on the server (Sarvam). Audio is cut into segments under
 * 30 seconds (the service's limit per request). Returns { stop, abort, result }:
 * stop() ends recording early and still transcribes; abort() discards everything and uploads nothing.
 */
export function startRecording({ lang, ms = 8000, segmentMs = 28000, onLevel }) {
  let stopped = false;
  let aborted = false;
  let wake;
  const stopSignal = new Promise((r) => (wake = r));

  const result = (async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const stopMeter = meter(stream, onLevel);
    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => window.MediaRecorder?.isTypeSupported?.(m)) || "";
    const blobs = [];
    const deadline = Date.now() + ms;
    try {
      while (!stopped && Date.now() < deadline) {
        const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
        const chunks = [];
        recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        recorder.start();
        const segEnd = Math.min(deadline, Date.now() + segmentMs);
        await Promise.race([new Promise((r) => setTimeout(r, Math.max(0, segEnd - Date.now()))), stopSignal]);
        await new Promise((r) => { recorder.onstop = r; recorder.stop(); });
        blobs.push(new Blob(chunks, { type: recorder.mimeType || "audio/webm" }));
      }
    } finally {
      stream.getTracks().forEach((t) => t.stop());
      stopMeter();
    }
    const texts = [];
    for (const blob of blobs) {
      if (aborted) return "";
      if (blob.size < 1200) continue;
      const res = await fetch(`/api/stt?lang=${encodeURIComponent(lang)}`, { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `speech service ${res.status}`);
      texts.push(data.transcript || "");
    }
    return aborted ? "" : texts.join(" ").trim();
  })();

  return {
    stop: () => { stopped = true; wake(); },
    abort: () => { aborted = true; stopped = true; wake(); },
    result,
  };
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
