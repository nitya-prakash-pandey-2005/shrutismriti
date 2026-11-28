// Level maths for the digits-in-noise test. Pure functions, unit tested.
// The noise plays at a fixed level and the speech level moves, so nothing clips even at -24 dB SNR.

export const NOISE_TARGET_RMS = 0.05;

export function rms(samples) {
  if (!samples.length) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  return Math.sqrt(sum / samples.length);
}

/** Gains that put the noise at NOISE_TARGET_RMS and the speech snrDb above (or below) it. */
export function gainsForSnr(snrDb, speechRms, noiseRms, noiseTarget = NOISE_TARGET_RMS) {
  const noiseGain = noiseTarget / noiseRms;
  const speechGain = (noiseTarget * 10 ** (snrDb / 20)) / speechRms;
  return { speechGain, noiseGain };
}

/** Start times (s) of three digit clips: 500 ms lead, 200 ms between digits, 500 ms tail. */
export function tripletSchedule(durations, lead = 0.5, gap = 0.2, tail = 0.5) {
  const starts = [];
  let t = lead;
  durations.forEach((d, i) => {
    starts.push(t);
    t += d + (i < durations.length - 1 ? gap : 0);
  });
  return { starts, total: t + tail };
}
