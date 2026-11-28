// Digits-in-noise hearing screen (Smits 2013 procedure; Hindi DIN-H cutoff).
// The elder hears three digits in noise and says them back. A correct triplet makes the next one harder.

export const DIN_TRIALS = 24;
export const DIN_CUTOFF = -5.6; // dB SNR, 95th percentile of 106 normal-hearing Hindi listeners (DIN-H, 2024)
const MAX_SNR = 10;
const MIN_SNR = -24;

const shuffle = (arr, rand) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

// Fill one position of 9 triplets with a permutation of 1–9 that respects the rules, by backtracking.
function fillPosition(block, pos, rand) {
  const used = new Set();
  const ok = (row, d) => !row.slice(0, pos).includes(d) && (pos === 0 || Math.abs(row[pos - 1] - d) !== 1);
  const place = (i) => {
    if (i === block.length) return true;
    for (const d of shuffle(DIGITS, rand)) {
      if (used.has(d) || !ok(block[i], d)) continue;
      used.add(d); block[i][pos] = d;
      if (place(i + 1)) return true;
      used.delete(d);
    }
    return false;
  };
  return place(0);
}

/**
 * n triplets of three different digits 1–9, with no neighbouring digits like 3-4.
 * Built in blocks of 9 so every digit appears equally often in each position.
 */
export function makeTriplets(n = DIN_TRIALS, rand = Math.random) {
  const out = [];
  while (out.length < n) {
    let block;
    do {
      block = Array.from({ length: 9 }, () => []);
    } while (![0, 1, 2].every((pos) => fillPosition(block, pos, rand)));
    out.push(...shuffle(block, rand));
  }
  return out.slice(0, n);
}

/** One adaptive run: starts at 0 dB, 4 dB steps for the first 3 trials, then 2 dB. trials: 24 (8 = demo only). */
export function createDin({ trials = DIN_TRIALS } = {}) {
  const din = {
    trials,
    snr: 0,
    trial: 0,
    done: false,
    history: [],
    answer(correct) {
      if (din.done) return;
      din.history.push({ snr: din.snr, correct: Boolean(correct) });
      const step = din.history.length <= 3 ? 4 : 2;
      din.snr = Math.min(MAX_SNR, Math.max(MIN_SNR, din.snr + (correct ? -step : step)));
      din.trial = din.history.length;
      din.done = din.history.length >= din.trials;
    },
    srt() {
      if (!din.done) return null;
      const later = din.history.slice(4).map((h) => h.snr);
      return later.reduce((a, b) => a + b, 0) / later.length;
    },
  };
  return din;
}

/** Refer for a hearing check when the speech reception threshold is worse (higher) than the cutoff. */
export function dinRefer(srt) {
  return typeof srt === "number" && srt > DIN_CUTOFF;
}
