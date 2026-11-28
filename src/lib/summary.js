// Turns a finished check into its result: colour, ICOPE card, reasons and where to go for help.
// Pure: the same answers always give the same result.
import { memoryConcerns, overall, icopeCard, dropFromLast as dropped } from "../core/scoring.js";
import { dinRefer } from "../core/din.js";
import { routes } from "../core/router.js";
import { GDS_CONCERN_IF } from "../content/index.js";

const yesCount = (arr = []) => arr.filter((a) => a === "yes").length;
const num = (v) => (typeof v === "number" && !Number.isNaN(v) ? v : null);

/** session: { person, answers }. previous: { animals, delayed } from this person's last check, if any. */
export function summarise(session, previous = null) {
  const a = session.answers ?? {};
  const person = session.person ?? {};

  const srt = num(a.din?.srt);
  const hearingRefer = dinRefer(srt);
  const gds5 = (a.gds5 ?? []).length ? (a.gds5 ?? []).filter((ans, i) => ans && ans === GDS_CONCERN_IF[i]).length : null;
  const phq2Yes = (a.phq2 ?? []).includes("yes");
  const informant = (a.csid ?? []).length ? yesCount(a.csid) : null;
  // An item that was asked and not answered correctly ("No answer" included) is an error, as in ICOPE.
  const orientationErrors = a.orientation ? ["day", "place"].filter((k) => k in a.orientation && a.orientation[k] !== true).length : null;
  const animals = num(a.animals?.count);
  const delayed = num(a.delayed);

  const concerns = memoryConcerns({ band: person.schooling ?? "none", animals, delayed, orientationErrors, informant });
  const icope = icopeCard({
    concerns,
    chairRiseSeconds: num(a.chairRiseSeconds),
    weightLoss: a.icope?.weightLoss === true,
    appetiteLoss: a.icope?.appetiteLoss === true,
    visionTrouble: a.icope?.visionTrouble === true,
    eyeProblem: a.icope?.eyeProblem === true,
    hearingRefer,
    hearingTested: srt !== null,
    hearingSelf: a.icope?.hearingSelf === true,
    phq2Yes,
    gds5,
  });
  const icopeFails = ["nutrition", "vision", "mobility"].filter((d) => icope[d].status === "care");
  const dropFromLast = dropped(previous, { animals, delayed });
  const colour = overall({ concerns, gds5, phq2Yes, hearingRefer, icopeFails, dropFromLast });
  const memoryColour = concerns.length >= 2 ? "red" : concerns.length === 1 ? "amber" : "green";
  const moodFlag = phq2Yes || (gds5 ?? 0) >= 3;

  return {
    colour,
    concerns,
    icope,
    hearingRefer,
    memoryColour,
    moodFlag,
    dropFromLast,
    routes: routes({ age: num(person.age), hearingRefer, bplOrIncomeUnder15k: a.incomeOk ?? null, udid40: a.udid === true, memoryColour, moodFlag }),
    scores: { srt, trials: a.trials ?? [], animals, delayed, orientationErrors, gds5, phq2Yes, informant, chairRiseSeconds: num(a.chairRiseSeconds), switches: a.animals?.switches ?? null },
  };
}
