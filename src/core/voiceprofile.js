// How ShrutiSmriti speaks to this elder. If the hearing check says "refer", or the elder says they have
// trouble hearing, every later prompt is spoken more slowly, louder, and shown larger. The helper can
// switch this on or off at any time. The hearing test's own digits never change: their levels are the test.
import { dinRefer } from "./din.js";

export const NORMAL = Object.freeze({ adapted: false, rate: 1, gain: 1, textScale: 1, reason: null });
// rate 0.85: about 15% slower, still natural. gain 1.8: about +5 dB, passed through a limiter.
export const ADAPTED = Object.freeze({ adapted: true, rate: 0.85, gain: 1.8, textScale: 1.18 });

/** session: { voiceAdapt?: true | false, answers }. Returns { adapted, rate, gain, textScale, reason }. */
export function voiceProfile(session) {
  const a = session?.answers ?? {};
  const override = session?.voiceAdapt;
  if (override === false) return { ...NORMAL };
  const srt = typeof a.din?.srt === "number" ? a.din.srt : null;
  const reason = a.din?.refer === true || dinRefer(srt) ? "hearing_refer"
    : a.icope?.hearingSelf === true ? "hearing_self"
    : override === true ? "helper"
    : null;
  return reason ? { ...ADAPTED, reason } : { ...NORMAL };
}

export const VOICE_REASONS = {
  hearing_refer: "the hearing check suggests difficulty hearing speech in noise",
  hearing_self: "they said they have trouble hearing",
  helper: "the helper switched it on",
};
