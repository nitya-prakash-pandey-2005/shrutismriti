// Entitlement router: after the check, send each person to help they can actually get.
// Scheme details as researched on 28 Nov 2026 (see README sources). English text here; the UI may
// replace titles and steps by id from the language pack.

const ROUTES = {
  rvy: {
    title: "Free hearing aid (Rashtriya Vayoshri Yojana)",
    why: "The hearing check suggests difficulty hearing speech in noise.",
    steps: [
      "Ask the ASHA or the district social welfare office when the next ALIMCO assessment camp is.",
      "Bring the Aadhaar card and a BPL card or income certificate (up to Rs 15,000 a month).",
      "After the assessment, the hearing aid is given free at a distribution camp.",
    ],
  },
  adip: {
    title: "Hearing aid under ADIP (UDID card, 40% or more disability)",
    why: "With a UDID card, ADIP can also provide a hearing aid.",
    steps: [
      "Bring the UDID card, Aadhaar and income proof to an ALIMCO centre or the District Disability Rehabilitation Centre.",
      "Note: renewal of ADIP after March 2026 is not yet confirmed. Ask at the centre.",
    ],
  },
  vayvandana: {
    title: "Ayushman Vay Vandana card (everyone aged 70+)",
    why: "Free hospital treatment cover of up to Rs 5 lakh a year, whatever the income.",
    steps: [
      "Enrol with the Aadhaar card in the Ayushman app, at an empanelled hospital or at a Common Service Centre.",
    ],
  },
  nphce: {
    title: "Geriatric clinic (NPHCE) at the district hospital or CHC",
    why: "The memory check found changes that a doctor should look at.",
    steps: [
      "Show the doctor's note from ShrutiSmriti.",
      "Ask for vitamin B12 and thyroid (TSH) tests: both are common and treatable causes of memory problems.",
    ],
  },
  telemanas: {
    title: "Tele-MANAS mental health helpline",
    why: "The mood questions suggest the person may be feeling low.",
    steps: ["Call 14416. It is free, open 24 hours, and available in 20 languages."],
    phone: "14416",
  },
  elderline: {
    title: "Elderline: national helpline for senior citizens",
    why: "Information, guidance and emotional support for older people.",
    steps: ["Call 14567."],
    phone: "14567",
  },
};

const make = (id, extra = {}) => ({ id, ...ROUTES[id], ...extra });

/**
 * age: years. hearingRefer: DIN said refer. bplOrIncomeUnder15k: true / false / null (not asked yet).
 * udid40: UDID card with 40%+ disability. memoryColour: 'red' | 'amber' | 'green' for memory. moodFlag: boolean.
 */
export function routes({ age = null, hearingRefer = false, bplOrIncomeUnder15k = null, udid40 = false, memoryColour = "green", moodFlag = false } = {}) {
  const out = [];
  const senior = typeof age === "number" && age >= 60;
  if (hearingRefer && senior && bplOrIncomeUnder15k !== false) {
    out.push(make("rvy", { confidence: bplOrIncomeUnder15k === true ? "eligible" : "check" }));
  }
  if (hearingRefer && udid40) out.push(make("adip", { confidence: "check" }));
  if (memoryColour === "red" || memoryColour === "amber") out.push(make("nphce"));
  if (moodFlag) out.push(make("telemanas"));
  if (typeof age === "number" && age >= 70) out.push(make("vayvandana"));
  if (senior) out.push(make("elderline"));
  return out;
}

export const ROUTE_IDS = Object.keys(ROUTES);

/** A route's details by id (used when a result arrives through a family link), or null. */
export const routeInfo = (id) => (ROUTES[id] ? make(id) : null);
