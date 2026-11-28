// Deterministic scoring. No AI model ever decides a result.
// Thresholds are provisional values from ICMR-NCTB and LASI-DAD ranges; they live here in one table.

export const BANDS = {
  none: { animalsBelow: 8, recallAtMost: 2 },
  "1-5": { animalsBelow: 9, recallAtMost: 2 },
  "6+": { animalsBelow: 11, recallAtMost: 3 },
};

const has = (v) => typeof v === "number" && !Number.isNaN(v);

/** Memory concerns as reason keys. Skipped steps (null) never count. */
export function memoryConcerns({ band = "none", animals = null, delayed = null, orientationErrors = null, informant = null }) {
  const b = BANDS[band] ?? BANDS.none;
  const out = [];
  if (has(animals) && animals < b.animalsBelow) out.push("animals_low");
  if (has(delayed) && delayed <= b.recallAtMost) out.push("recall_low");
  if (has(orientationErrors) && orientationErrors >= 1) out.push("orientation");
  if (has(informant) && informant >= 2) out.push("informant");
  return out;
}

/** Green, amber or red for the whole check. */
export function overall({ concerns = [], gds5 = null, phq2Yes = false, hearingRefer = false, icopeFails = [], dropFromLast = false }) {
  if (concerns.length >= 2) return "red";
  if (concerns.length === 1 || (has(gds5) && gds5 >= 3) || phq2Yes || hearingRefer || icopeFails.length > 0 || dropFromLast) return "amber";
  return "green";
}

const domain = (reasons, notDone = false) => ({ status: notDone ? "not_done" : reasons.length ? "care" : "ok", reasons });

/** WHO ICOPE Step 1 card: six domains, each ok, care or not done. */
export function icopeCard(a) {
  const pick = (pairs) => pairs.filter(([cond]) => cond).map(([, key]) => key);
  return {
    cognition: domain(a.concerns ?? []),
    mobility: domain(has(a.chairRiseSeconds) && a.chairRiseSeconds > 14 ? ["chair_rise_slow"] : [], !has(a.chairRiseSeconds)),
    nutrition: domain(pick([[a.weightLoss, "weight_loss"], [a.appetiteLoss, "appetite_loss"]])),
    vision: domain(pick([[a.visionTrouble, "vision_trouble"], [a.eyeProblem, "eye_problem"]])),
    hearing: domain(pick([[a.hearingRefer, "din_refer"], [a.hearingSelf, "hearing_self_report"]]), a.hearingTested === false && !a.hearingSelf),
    mood: domain(pick([[a.phq2Yes, "phq2_yes"], [has(a.gds5) && a.gds5 >= 3, "gds5_high"]])),
  };
}

/** True when this check is clearly worse than the person's last one. */
export function dropFromLast(prev, cur) {
  if (!prev || !cur) return false;
  const animalDrop = has(prev.animals) && has(cur.animals) && prev.animals - cur.animals >= 3;
  const recallDrop = has(prev.delayed) && has(cur.delayed) && prev.delayed - cur.delayed >= 2;
  return animalDrop || recallDrop;
}
