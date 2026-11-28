// Plain-language labels for the helper and the doctor. The elder hears their own language.
export const DOMAINS = [
  ["cognition", "Memory and thinking"],
  ["hearing", "Hearing"],
  ["mood", "Mood"],
  ["mobility", "Moving"],
  ["nutrition", "Eating and weight"],
  ["vision", "Seeing"],
];

export const REASONS = {
  animals_low: "Named fewer animals than expected for their schooling",
  recall_low: "Remembered few of the ten words after a delay",
  orientation: "Unsure of the day or the place",
  informant: "The family has noticed changes",
  chair_rise_slow: "Chair rise took longer than 14 seconds",
  weight_loss: "Lost weight without trying",
  appetite_loss: "Lost appetite",
  vision_trouble: "Trouble seeing far or near",
  eye_problem: "Eye disease, or diabetes or blood pressure medicine",
  din_refer: "Missed numbers in background noise",
  hearing_self_report: "Says hearing is a problem",
  phq2_yes: "Feeling low, or little interest in things",
  gds5_high: "Mood questions point to low mood",
};

export const VERDICT = {
  green: { label: "Looks fine today", key: "resultGreen" },
  amber: { label: "Needs a closer look", key: "resultAmber" },
  red: { label: "See a doctor soon", key: "resultRed" },
};

export const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const addMonths = (iso, m) => { const d = new Date(iso); d.setMonth(d.getMonth() + m); return d.toISOString(); };
