// Plays digit triplets in speech-shaped noise through the Web Audio API.
// Digit clips are pre-rendered once (public/voice/<code>/d1..d9.mp3), trimmed and set to equal loudness here.
// The noise is built from the same clips (many overlapping, randomly offset copies), so its spectrum matches speech.
import { gainsForSnr, rms, tripletSchedule } from "./levels.js";

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const SPEECH_RMS = 0.1;

let ctx = null;
export function audioCtx() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

async function fetchBuffer(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`missing ${url}`);
  return audioCtx().decodeAudioData(await res.arrayBuffer());
}

// Cut leading and trailing silence, mix to mono and scale to SPEECH_RMS.
function prepare(buf) {
  const ac = audioCtx();
  const mono = new Float32Array(buf.length);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i++) mono[i] += d[i] / buf.numberOfChannels;
  }
  let peak = 0;
  for (const v of mono) peak = Math.max(peak, Math.abs(v));
  const thr = peak * 0.04;
  let a = 0, b = mono.length - 1;
  while (a < b && Math.abs(mono[a]) < thr) a++;
  while (b > a && Math.abs(mono[b]) < thr) b--;
  const pad = Math.floor(buf.sampleRate * 0.02);
  const cut = mono.slice(Math.max(0, a - pad), Math.min(mono.length, b + pad));
  const scale = SPEECH_RMS / (rms(cut) || 1);
  const out = ac.createBuffer(1, cut.length, buf.sampleRate);
  const od = out.getChannelData(0);
  for (let i = 0; i < cut.length; i++) od[i] = cut[i] * scale;
  return out;
}

function buildNoise(clips, seconds = 6) {
  const ac = audioCtx();
  const sr = clips[0].sampleRate;
  const out = ac.createBuffer(1, Math.floor(sr * seconds), sr);
  const d = out.getChannelData(0);
  for (let k = 0; k < 80; k++) {
    const clip = clips[Math.floor(Math.random() * clips.length)].getChannelData(0);
    const start = Math.floor(Math.random() * Math.max(1, d.length - clip.length));
    const flip = Math.random() < 0.5 ? -1 : 1;
    for (let i = 0; i < clip.length; i++) d[start + i] += flip * clip[i];
  }
  return { buffer: out, rms: rms(d) };
}

export class DinPlayer {
  constructor() {
    this.voiceCode = null;
    this.digits = null;
    this.noise = null;
    this.noiseRms = 1;
  }

  /** Load digit clips for a language, falling back to Hindi, then English. Returns the code used, or null. */
  async load(preferred) {
    for (const code of [...new Set([preferred, "hi", "en"])]) {
      try {
        const raw = await Promise.all(DIGITS.map((d) => fetchBuffer(`/voice/${code}/d${d}.mp3`)));
        this.digits = raw.map(prepare);
        const { buffer, rms: nr } = buildNoise(this.digits);
        this.noise = buffer;
        this.noiseRms = nr;
        this.voiceCode = code;
        return code;
      } catch { /* try the next language */ }
    }
    return null;
  }

  /** Play one triplet at snrDb. Resolves when the sound has finished. */
  async play(triplet, snrDb, { antiphasic = false } = {}) {
    const ac = audioCtx();
    if (ac.state === "suspended") await ac.resume();
    const clips = triplet.map((d) => this.digits[d - 1]);
    const sched = tripletSchedule(clips.map((c) => c.duration));
    const { speechGain, noiseGain } = gainsForSnr(snrDb, SPEECH_RMS, this.noiseRms);
    const t0 = ac.currentTime + 0.06;

    const noise = ac.createBufferSource();
    noise.buffer = this.noise;
    const ng = ac.createGain();
    ng.gain.setValueAtTime(0, t0);
    ng.gain.linearRampToValueAtTime(noiseGain, t0 + 0.1);
    ng.gain.setValueAtTime(noiseGain, t0 + sched.total - 0.1);
    ng.gain.linearRampToValueAtTime(0, t0 + sched.total);
    noise.connect(ng).connect(ac.destination);
    const offset = Math.random() * Math.max(0, this.noise.duration - sched.total - 0.05);
    noise.start(t0, offset, sched.total);

    const merger = ac.createChannelMerger(2);
    merger.connect(ac.destination);
    clips.forEach((buf, i) => {
      const src = ac.createBufferSource();
      src.buffer = buf;
      const left = ac.createGain();
      const right = ac.createGain();
      left.gain.value = speechGain;
      right.gain.value = antiphasic ? -speechGain : speechGain; // antiphasic: digits inverted in one ear
      src.connect(left).connect(merger, 0, 0);
      src.connect(right).connect(merger, 0, 1);
      src.start(t0 + sched.starts[i]);
    });

    await new Promise((r) => setTimeout(r, (sched.total + 0.12) * 1000));
  }
}
